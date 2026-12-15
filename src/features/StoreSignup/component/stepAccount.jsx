import { useFormContext } from "react-hook-form";
import i18next from "i18next";
import { Lock } from "lucide-react";
import PrimaryButton from "@/component/ux/primaryButton";
import { PasswordInput } from "@/component/ux/formField";
import { Field, StepHeader } from "./ui";
import { fieldClass } from "./fieldClass";

const t = (key) => i18next.t(`storeSignup.${key}`);

// Step 1 of 4 — "معلومات الحساب"
const StepAccount = ({ onNext, onBack }) => {
  const { register, getValues, formState: { errors } } = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <StepHeader title={t("account.title")} step={1} onBack={onBack} />

      <Field id="owner_name" label={t("account.owner_name")} error={errors.owner_name?.message}>
        <input id="owner_name" autoComplete="name" className={fieldClass(!!errors.owner_name)} {...register("owner_name")} />
      </Field>

      {/* Verified number — locked, like the app */}
      <Field id="locked-mobile" label={i18next.t("login.mobile")}>
        <div className="flex items-center justify-between gap-3 h-[3.25rem] rounded-2xl px-4 bg-[#ECEDEC] text-[#374151]">
          <span id="locked-mobile" dir="ltr" className="font-semibold">+{getValues("mobile")}</span>
          <Lock size={17} className="text-[#9CA3AF]" aria-label={t("account.mobile_verified")} />
        </div>
      </Field>

      <Field id="password" label={i18next.t("login.password")} error={errors.password?.message}>
        <PasswordInput id="password" autoComplete="new-password" hasError={!!errors.password} {...register("password")} />
      </Field>

      <Field id="password_confirmation" label={t("account.password_confirmation")} error={errors.password_confirmation?.message}>
        <PasswordInput
          id="password_confirmation"
          autoComplete="new-password"
          hasError={!!errors.password_confirmation}
          {...register("password_confirmation")}
        />
      </Field>

      <Field id="email" label={t("account.email")} optional error={errors.email?.message}>
        <input id="email" type="email" dir="ltr" autoComplete="email" className={fieldClass(!!errors.email)} {...register("email")} />
      </Field>

      <PrimaryButton type="submit" className="w-full mt-3 !h-14 !rounded-2xl">
        {i18next.t("signUp.next")}
      </PrimaryButton>
    </form>
  );
};

export default StepAccount;
