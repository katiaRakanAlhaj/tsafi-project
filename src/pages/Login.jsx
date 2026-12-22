import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getFcmToken } from "@/lib/firebase";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import i18next from "i18next";
import signUpImage from "@/assets/images/signUpImage.jpg";
import SignUpTitle from "@/component/ux/signUpTitle";
import PrimaryButton from "@/component/ux/primaryButton";
import { FormField, PasswordInput, Spinner } from "@/component/ux/formField";
import PhoneField from "@/component/ux/phoneField";
import { saveLoginToBrowser } from "@/utils/savedLogin";
import { setGuest } from "@/utils/auth";
import { useLogin, getLoginErrorMessage } from "@/features/Login/hook/useLogin";
import AccountTypeSelector from "@/features/Login/component/accountTypeSelector";
import { loginSchema } from "@/features/Login/schema/authSchemas";
import { ACCOUNT_TYPE_VALUES } from "@/features/Login/accountTypes";

const Login = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const prefix = `/${lang || "ar"}`;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema()),
    // Preselect only when there's a single card to choose from
    defaultValues: {
      type: ACCOUNT_TYPE_VALUES.length === 1 ? ACCOUNT_TYPE_VALUES[0] : "",
      mobile: "",
      password: "",
    },
  });

  const { mutate: login, isPending } = useLogin({
    onSuccess: async (res, values) => {
      // Ask the browser to save the number + password (🔑 key icon / autofill next time)
      await saveLoginToBrowser({
        mobile: values.mobile,
        password: values.password,
        name: res?.user?.name || res?.data?.user?.name,
      });
      toast.success(res?.message || i18next.t("login.success"));
      // Home page; orders are reached from "أهلاً ← لوحة التحكم"
      navigate(prefix, { replace: true });
    },
    onError: (error) => {
      toast.error(getLoginErrorMessage(error, i18next.t("login.failed")));
    },
  });

  // Ask for notification permission on this click and send the browser's
  // FCM token with the login, so the server can push to this browser.
  // If the user says no (or it's not supported), login works the same without it.
  const [preparing, setPreparing] = useState(false);
  const onSubmit = async (values) => {
    setPreparing(true);
    // Respect "تفعيل الإشعارات" if it was switched off on this browser
    const fcm_token = await getFcmToken({ ask: true });
    setPreparing(false);
    if (import.meta.env.DEV) {
      console.info(
        fcm_token
          ? `[fcm] ✅ token sent with login: ${fcm_token}`
          : `[fcm] ❌ no token sent with login (permission: ${window.Notification?.permission})`,
      );
    }
    login(fcm_token ? { ...values, fcm_token } : values);
  };

  return (
    <div className="grid lg:grid-cols-12 grid-cols-1 gap-y-0 min-h-screen">
      <div className="lg:col-span-5 col-span-1">
        <img
          className="w-full h-[24rem] md:h-[30rem] lg:h-[47rem] object-cover"
          src={signUpImage}
          alt="login"
        />
      </div>

      <div className="lg:col-span-7 col-span-1 flex flex-col justify-center bg-[#F8F3EF] px-5 sm:px-10 md:px-24 lg:px-[9rem] py-8 md:py-12 lg:py-0">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="w-full max-w-[26.5rem] mx-auto lg:mx-0"
        >
          <SignUpTitle title={i18next.t("login.title")} />

          <Controller
            name="type"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <AccountTypeSelector value={field.value} onChange={field.onChange} />
                {fieldState.error && (
                  <p className="text-red-500 text-xs mt-1">{fieldState.error.message}</p>
                )}
              </>
            )}
          />

          <FormField
            id="mobile"
            label={i18next.t("login.mobile")}
            error={errors.mobile?.message}
            className="mt-6"
          >
            <Controller
              name="mobile"
              control={control}
              render={({ field }) => (
                <PhoneField
                  id="mobile"
                  name="username"
                  autoComplete="username"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  hasError={!!errors.mobile}
                />
              )}
            />
          </FormField>

          <FormField
            id="password"
            label={i18next.t("login.password")}
            error={errors.password?.message}
            className="mt-5"
          >
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              hasError={!!errors.password}
              {...register("password")}
            />
          </FormField>

          <button
            type="button"
            onClick={() => navigate(`${prefix}/ForgotPassword`)}
            className="mt-3 text-[#0E5C54] text-xs md:text-sm cursor-pointer hover:underline"
          >
            {i18next.t("login.forgot_password")}
          </button>

          <PrimaryButton
            type="submit"
            disabled={isPending || preparing}
            className="w-full mt-5 !h-[3rem] !rounded-lg"
          >
            {isPending || preparing ? <Spinner /> : i18next.t("login.submit")}
          </PrimaryButton>

          <p className="mt-5 text-center text-[#0E5C54] text-sm md:text-base">
            {i18next.t("login.no_account")}{" "}
            <button
              type="button"
              onClick={() => navigate(`${prefix}/SignUp`)}
              className="font-bold underline cursor-pointer"
            >
              {i18next.t("login.create_account")}
            </button>
          </p>

          {/* Browse as guest: no login, home page shows "Welcome, Guest" */}
          <div className="mt-5 flex items-center gap-3 text-[#6B7280] text-xs">
            <span className="h-px flex-1 bg-black/10" />
            {i18next.t("login.or")}
            <span className="h-px flex-1 bg-black/10" />
          </div>
          <button
            type="button"
            onClick={() => {
              setGuest();
              navigate(prefix, { replace: true });
            }}
            className="mt-4 w-full h-[3rem] rounded-lg border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-colors cursor-pointer"
          >
            {i18next.t("login.browse_as_guest")}
          </button>

          {/* <button
            type="button"
            className="mt-4 text-[#0E5C54] text-xs md:text-sm cursor-pointer hover:underline"
          >
            {i18next.t("login.sso")}
          </button> */}
        </form>
      </div>
    </div>
  );
};

export default Login;
