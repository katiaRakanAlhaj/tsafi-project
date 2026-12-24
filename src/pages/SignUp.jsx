import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import i18next from "i18next";
import signUpImage from "@/assets/images/signUpImage.jpg";
import ScrollToTop from "@/component/ScrollToTop/ScrollToTop";
import { getErrorMessage } from "@/api/unwrap";
import { getFcmToken } from "@/lib/firebase";

import { EMPTY_SIGNUP, STEP_FIELDS, fieldStep, signupSchema } from "@/features/StoreSignup/schema";
import { registerStore, sendRegisterOtp, verifyRegisterOtp } from "@/features/StoreSignup/api/signupApi";
import StepPhone from "@/features/StoreSignup/component/stepPhone";
import StepOtp from "@/features/StoreSignup/component/stepOtp";
import StepAccount from "@/features/StoreSignup/component/stepAccount";
import StepLocation from "@/features/StoreSignup/component/stepLocation";
import StepStore from "@/features/StoreSignup/component/stepStore";
import StepReview from "@/features/StoreSignup/component/stepReview";
import { startWaitingForApproval } from "@/features/StoreSignup/approval";
import PendingReview from "@/features/StoreSignup/component/pendingReview";

const t = (key) => i18next.t(`storeSignup.${key}`);
const RESEND_SECONDS = 60;

// Flow (same as the app):
// phone -> otp -> account (1/4) -> location (2/4) -> store (3/4) -> review (4/4) -> done
const NEXT = { account: "location", location: "store", store: "review" };
const BACK = { otp: "phone", account: "phone", location: "account", store: "location", review: "store" };

const SignUp = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const prefix = `/${lang || "ar"}`;

  const methods = useForm({
    resolver: zodResolver(signupSchema()),
    defaultValues: EMPTY_SIGNUP,
    mode: "onTouched",
  });

  const [step, setStep] = useState("phone");
  const [registrationToken, setRegistrationToken] = useState(null);
  const [editing, setEditing] = useState(false); // came from "تعديل" on the review page
  const [seconds, setSeconds] = useState(0);
  const [preparing, setPreparing] = useState(false); // getting the FCM token before submit

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const toastError = (error, fallback) => toast.error(getErrorMessage(error, fallback));

  // ---------- 1) phone ----------
  const sendOtp = useMutation({
    mutationFn: sendRegisterOtp,
    onSuccess: (res) => {
      toast.success(res?.message || t("otp.sent"));
      methods.setValue("otp", "");
      setSeconds(RESEND_SECONDS);
      setStep("otp");
    },
    onError: (e) => toastError(e, t("errors.generic")),
  });

  const submitPhone = async () => {
    if (!(await methods.trigger(STEP_FIELDS.phone))) return;
    sendOtp.mutate({ mobile: methods.getValues("mobile") });
  };

  // ---------- 2) otp ----------
  const verifyOtp = useMutation({
    mutationFn: verifyRegisterOtp,
    onSuccess: (res) => {
      const token = res?.data?.registration_token ?? res?.registration_token;
      if (!token) return toast.error(t("errors.generic"));
      setRegistrationToken(token);
      toast.success(res?.message || t("otp.verified"));
      setStep(editing ? "review" : "account");
    },
    onError: (e) => toastError(e, t("errors.otp_wrong")),
  });

  const submitOtp = async () => {
    if (!(await methods.trigger(STEP_FIELDS.otp))) return;
    const { mobile, otp } = methods.getValues();
    verifyOtp.mutate({ mobile, otp });
  };

  // ---------- 3-5) steps ----------
  const goNext = async () => {
    if (!(await methods.trigger(STEP_FIELDS[step]))) return;
    setStep(editing ? "review" : NEXT[step]);
  };

  const editStep = (target) => {
    setEditing(true);
    setStep(target);
  };

  // ---------- 6) submit ----------
  const register = useMutation({
    mutationFn: registerStore,
    onSuccess: () => {
      setStep("done");
      // "Welcome, <store>" right away + automatic login once the admin approves
      startWaitingForApproval(methods.getValues());
    },
    onError: (error) => {
      const errors = error?.response?.data?.errors || {};
      const fields = Object.keys(errors);

      if (fields.includes("registration_token")) {
        // token expired / used -> verify the number again
        toast.error(errors.registration_token[0] || t("errors.token"));
        setRegistrationToken(null);
        setEditing(true);
        setStep("phone");
        return;
      }
      fields.forEach((f) => methods.setError(f, { type: "server", message: errors[f][0] }));
      const firstStep = fields.map(fieldStep).find(Boolean);
      if (firstStep) {
        setEditing(true);
        setStep(firstStep);
      }
      toastError(error, t("errors.generic"));
    },
  });

  const submitAll = async () => {
    if (!(await methods.trigger())) {
      const first = Object.keys(methods.formState.errors).map(fieldStep).find(Boolean);
      if (first) editStep(first);
      return;
    }
    const v = methods.getValues();

    // Ask for notification permission on this click and send this browser's FCM token,
    // so the store gets a push as soon as the admin approves it.
    // Refused / not supported -> the request is sent without it, as before.
    setPreparing(true);
    const fcm_token = await getFcmToken({ ask: true });
    setPreparing(false);

    register.mutate({
      registration_token: registrationToken,
      fcm_token, // dropped from the form-data when null
      store_name: v.store_name,
      owner_name: v.owner_name,
      password: v.password,
      password_confirmation: v.password_confirmation,
      email: v.email,
      country_id: v.country_id,
      governorate_id: v.governorate_id,
      address: v.address,
      landmark: v.landmark,
      lat: v.lat,
      lng: v.lng,
      category_id: v.category_id,
      about: v.about,
      image: v.image,
    });
  };

  const back = () => {
    if (editing && step !== "otp") return setStep("review");
    setStep(BACK[step]);
  };

  const loginLink = (
    <p className="mt-6 text-center text-[#0E5C54] text-sm md:text-base">
      {i18next.t("signUp.have_account")}{" "}
      <button
        type="button"
        onClick={() => navigate(`${prefix}/Login`)}
        className="font-bold underline cursor-pointer"
      >
        {i18next.t("signUp.Login")}
      </button>
    </p>
  );

  return (
    <div className="grid lg:grid-cols-12 grid-cols-1 content-start lg:min-h-screen">
      <ScrollToTop />
      <div className="lg:col-span-5 col-span-1">
        <img
          className="w-full h-40 sm:h-56 lg:h-screen lg:sticky lg:top-0 object-cover"
          src={signUpImage}
          alt=""
        />
      </div>

      <div className="lg:col-span-7 col-span-1 bg-[#F8F3EF] px-5 sm:px-10 md:px-24 lg:px-[7rem] xl:px-[9rem] py-8 md:py-12">
        <div className="w-full max-w-[30rem] mx-auto lg:mx-0">
          <FormProvider {...methods}>
            {step === "phone" && (
              <StepPhone onSubmit={submitPhone} sending={sendOtp.isPending} loginLink={loginLink} />
            )}
            {step === "otp" && (
              <StepOtp
                onSubmit={submitOtp}
                onBack={back}
                onResend={() => sendOtp.mutate({ mobile: methods.getValues("mobile") })}
                verifying={verifyOtp.isPending}
                resending={sendOtp.isPending}
                seconds={seconds}
              />
            )}
            {step === "account" && <StepAccount onNext={goNext} onBack={back} />}
            {step === "location" && <StepLocation onNext={goNext} onBack={back} />}
            {step === "store" && <StepStore onNext={goNext} onBack={back} />}
            {step === "review" && (
              <StepReview
                onSubmit={submitAll}
                onBack={back}
                onEdit={editStep}
                submitting={register.isPending || preparing}
              />
            )}
            {step === "done" && <PendingReview onDone={() => navigate(prefix)} />}
          </FormProvider>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
