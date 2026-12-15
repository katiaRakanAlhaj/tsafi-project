import client from "@/api/client";
import { unwrap } from "@/api/unwrap";

// 1) POST /send-otp  { mobile, purpose: "register" }            (Postman: "إرسال رمز OTP")
export const sendRegisterOtp = async ({ mobile }) =>
  unwrap(await client.post(`/send-otp`, { mobile, purpose: "register" }));

// 2) POST /v2/verify-otp  { mobile, otp, purpose: "register" }  (Postman: "التحقق من OTP")
//    -> { data: { registration_token } }  — proves the number; used instead of `mobile` below
export const verifyRegisterOtp = async ({ mobile, otp }) =>
  unwrap(await client.post(`/v2/verify-otp`, { mobile, otp, purpose: "register" }));

// GET /v2/countries                       -> [{ id, name, code, image }]   (Postman: "البلدان")
// GET /v2/countries?country_id=1          -> [{ id, name }] governorates   (Postman: "محافظات بلد")
export const fetchCountries = async () => unwrap(await client.get(`/v2/countries`));
export const fetchGovernorates = async (countryId) =>
  unwrap(await client.get(`/v2/countries`, { params: { country_id: countryId } }));

// 3) POST /v2/restaurant/register   multipart/form-data   (Postman: "انشاء حساب متجر")
//    registration_token, store_type, store_name, owner_name, password, password_confirmation,
//    email?, country_id, governorate_id, address, landmark?, lat, lng, category_id, about?, image,
//    fcm_token? (this browser's push token -> the store is notified as soon as it's approved)
//    -> 201, no token: the store can log in after the admin approves it.
export const registerStore = async (values) => {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    form.append(key, value instanceof File ? value : String(value));
  });
  return unwrap(
    await client.post(`/v2/restaurant/register`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );
};
