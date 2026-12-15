import { z } from "zod";
import i18next from "i18next";
import { isValidPhoneNumber } from "libphonenumber-js";

const t = (key) => i18next.t(`storeSignup.errors.${key}`);
const MAX_IMAGE_MB = 5;

// Which form fields each step owns (used to validate one step at a time,
// and to jump back to the right step when the server rejects a field).
export const STEP_FIELDS = {
  phone: ["mobile"],
  otp: ["otp"],
  account: ["owner_name", "password", "password_confirmation", "email"],
  location: ["country_id", "governorate_id", "lat", "lng", "address", "landmark"],
  store: ["store_name", "category_id", "image", "about"],
};

export const fieldStep = (field) =>
  Object.entries(STEP_FIELDS).find(([, fields]) => fields.includes(field))?.[0];

const required = (key) => z.string().trim().min(1, t(key));
const toNumber = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));

export const signupSchema = () =>
  z
    .object({
      mobile: z
        .string()
        .min(1, t("mobile"))
        .refine((v) => /^\d+$/.test(v) && isValidPhoneNumber(`+${v}`), t("mobile_invalid")),
      otp: z.string().regex(/^\d{4}$/, t("otp")),

      owner_name: required("owner_name"),
      password: z.string().min(8, t("password_min")),
      password_confirmation: z.string(),
      email: z.union([z.literal(""), z.string().trim().email(t("email"))]).optional(),

      country_id: z.preprocess(toNumber, z.number({ error: t("country") })),
      governorate_id: z.preprocess(toNumber, z.number({ error: t("governorate") })),
      lat: z.preprocess(toNumber, z.number({ error: t("location") })),
      lng: z.preprocess(toNumber, z.number({ error: t("location") })),
      address: required("address"),
      landmark: z.string().trim().optional(),

      store_name: required("store_name"),
      category_id: z.preprocess(toNumber, z.number({ error: t("category") })),
      image: z
        .any()
        .refine((f) => f instanceof File, t("image"))
        .refine((f) => !(f instanceof File) || f.type.startsWith("image/"), t("image_type"))
        .refine((f) => !(f instanceof File) || f.size <= MAX_IMAGE_MB * 1024 * 1024, t("image_size")),
      about: z.string().trim().optional(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: t("password_match"),
      path: ["password_confirmation"],
    });

export const EMPTY_SIGNUP = {
  mobile: "",
  otp: "",
  owner_name: "",
  password: "",
  password_confirmation: "",
  email: "",
  country_id: "",
  governorate_id: "",
  lat: "",
  lng: "",
  address: "",
  landmark: "",
  store_name: "",
  category_id: "",
  image: null,
  about: "",
};
