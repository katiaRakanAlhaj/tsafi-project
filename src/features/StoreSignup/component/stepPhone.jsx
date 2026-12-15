import { Controller, useFormContext } from "react-hook-form";
import i18next from "i18next";
import PrimaryButton from "@/component/ux/primaryButton";
import { Spinner } from "@/component/ux/formField";
import PhoneField from "@/component/ux/phoneField";
import { Field, StepHeader } from "./ui";

const t = (key) => i18next.t(`storeSignup.${key}`);

// "التحقق من رقم الهاتف" — POST /send-otp { mobile, purpose: "register" }
const StepPhone = ({ onSubmit, sending, loginLink }) => {
  const { control, formState: { errors } } = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
    >
      <StepHeader title={t("phone.title")} subtitle={t("phone.subtitle")} />

      <Field id="signup-mobile" label={i18next.t("login.mobile")} error={errors.mobile?.message}>
        <Controller
          name="mobile"
          control={control}
          render={({ field }) => (
            <PhoneField
              id="signup-mobile"
              autoComplete="tel"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              hasError={!!errors.mobile}
            />
          )}
        />
      </Field>

      <PrimaryButton type="submit" disabled={sending} className="w-full mt-8 !h-14 !rounded-2xl">
        {sending ? <Spinner /> : t("phone.send_code")}
      </PrimaryButton>

      {loginLink}
    </form>
  );
};

export default StepPhone;
