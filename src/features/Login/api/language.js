import client from "@/api/client";
import { getToken, getUser } from "@/utils/auth";
import { getFcmToken } from "@/lib/firebase";
import { pushSwitchedOff } from "@/lib/pushPreference";

// POST /user/language  { locale: "ar" | "en", fcm_token? }   (Postman: "تغيير اللغة")
// Tells the server which language this user wants — the backend uses it for the
// language of the push notifications it sends.
//
// fcm_token is sent too (when this browser has one): if the server resets the
// token while saving the language, this puts it back, so notifications keep
// arriving after an EN/AR switch without logging out and in again.
export const updateUserLanguage = async (locale, fcm_token) => {
  const body = fcm_token ? { locale, fcm_token } : { locale };
  const response = await client.post(`/user/language`, body);
  return response.data;
};

// Called ONLY when the user presses a language button (EN / AR).
// Logged out -> does nothing. Never blocks the language change:
// if the request fails, the site still switches language.
export const saveLanguageOnServer = async (locale) => {
  if (!locale || !getToken()) return;
  try {
    // current token of this browser (no permission prompt here)
    const fcm_token = pushSwitchedOff() ? null : await getFcmToken();
    await updateUserLanguage(locale, fcm_token);
    const user = getUser();
    if (user) localStorage.setItem("user", JSON.stringify({ ...user, locale }));
  } catch (e) {
    if (import.meta.env.DEV) console.warn("[language] couldn't update on server:", e);
  }
};
