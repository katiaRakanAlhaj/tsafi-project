import { z } from "zod";
import i18next from "i18next";
import { isValidPhoneNumber } from "libphonenumber-js";
import { ACCOUNT_TYPE_VALUES } from "../accountTypes";

// Schemas are built inside functions so error messages use the current language.

// Full number in digits with the country code, e.g. "963964576502".
// Checked against the chosen country's numbering rules (libphonenumber-js).
const mobileField = () =>
  z
    .string()
    .trim()
    .min(1, i18next.t("login.mobile_required"))
    .refine((v) => /^\d+$/.test(v) && isValidPhoneNumber(`+${v}`), i18next.t("login.mobile_invalid"));

export const loginSchema = () =>
  z.object({
    type: z.enum(ACCOUNT_TYPE_VALUES, { error: i18next.t("login.type_required") }),
    mobile: mobileField(),
    password: z.string().min(1, i18next.t("login.password_required")),
  });

export const mobileSchema = () => z.object({ mobile: mobileField() });

export const otpSchema = (length) =>
  z.object({
    otp: z
      .string()
      .regex(new RegExp(`^\\d{${length}}$`), i18next.t("forgot.otp_required")),
  });

export const newPasswordSchema = () =>
  z
    .object({
      password: z
        .string()
        .min(1, i18next.t("login.password_required"))
        .min(8, i18next.t("forgot.password_min")),
      password_confirmation: z.string(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: i18next.t("forgot.password_mismatch"),
      path: ["password_confirmation"],
    });
