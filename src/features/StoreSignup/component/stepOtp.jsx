import { Controller, useFormContext } from "react-hook-form";
import i18next from "i18next";
import PrimaryButton from "@/component/ux/primaryButton";
import { Spinner } from "@/component/ux/formField";
import OtpInput from "@/features/ForgotPassword/component/otpInput";
import logoIcon from "@/assets/images/tsafi.png";
import { StepHeader } from "./ui";

const t = (key, opts) => i18next.t(`storeSignup.${key}`, opts);

// "رمز التحقق" — POST /v2/verify-otp { mobile, otp, purpose: "register" }
const StepOtp = ({ onSubmit, onBack, onResend, verifying, resending, seconds }) => {
  const { control, getValues, formState: { errors } } = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
    >
      <StepHeader onBack={onBack} />

      <div className="flex flex-col items-center text-center">
        <img src={logoIcon} alt="" className="size-20 object-contain" />
        <h1 className="mt-5 text-2xl md:text-[1.75rem] font-bold text-[#1F2A37]">{t("otp.title")}</h1>
        <p className="mt-2 text-sm text-[#6B7280]">{t("otp.subtitle")}</p>
        <p dir="ltr" className="mt-1 text-lg font-semibold text-[#1F2A37]">
          +{getValues("mobile")}
        </p>

        <div className="mt-7">
          <Controller
            name="otp"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <OtpInput length={4} value={field.value} onChange={field.onChange} hasError={!!fieldState.error} />
                {fieldState.error && (
                  <p className="text-red-500 text-xs mt-2">{errors.otp?.message}</p>
                )}
              </>
            )}
          />
        </div>
      </div>

      <PrimaryButton type="submit" disabled={verifying} className="w-full mt-8 !h-14 !rounded-2xl">
        {verifying ? <Spinner /> : t("otp.confirm")}
      </PrimaryButton>

      <p className="mt-5 text-center text-sm text-[#6B7280]">
        {seconds > 0 ? (
          t("otp.resend_in", { seconds })
        ) : (
          <button
            type="button"
            onClick={onResend}
            disabled={resending}
            className="font-bold text-primary underline cursor-pointer disabled:opacity-50"
          >
            {t("otp.resend")}
          </button>
        )}
      </p>
    </form>
  );
};

export default StepOtp;
