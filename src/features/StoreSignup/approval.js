import { loginRequest } from "@/features/Login/api/login";
import { ACCOUNT_TYPE_VALUES } from "@/features/Login/accountTypes";
import { getFcmToken } from "@/lib/firebase";
import { getPendingStore, getToken, setAuth, setPendingStore } from "@/utils/auth";

// After sign-up the server gives no token: the store can log in only once the
// admin approves it (until then /v2/login answers 403). So the owner doesn't have
// to log in by hand, we keep what they just typed and try again when an approval
// push arrives or they come back to the tab.
//
// The password is kept in MEMORY only — never in localStorage. After a page
// reload it's gone, and the owner logs in normally.
let credentials = null;
let lastTry = 0;
let running = null;

// Small square copy of the store image, light enough for localStorage
const thumbnail = async (file) => {
  try {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    canvas
      .getContext("2d")
      .drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 128, 128);
    return canvas.toDataURL("image/jpeg", 0.8);
  } catch {
    return null; // the initials are shown instead
  }
};

// Sign-up succeeded -> "Welcome, <store name>" while the admin reviews it
export const startWaitingForApproval = async ({ store_name, image, mobile, password }) => {
  credentials = { mobile, password };
  lastTry = Date.now();
  setPendingStore({ name: store_name, image: await thumbnail(image) });
};

// Resolves to true when the store is now logged in.
// Without `force` it asks the server at most once a minute.
export const tryApprovedLogin = ({ force = false } = {}) => {
  if (getToken() || !getPendingStore()) {
    credentials = null;
    return Promise.resolve(false);
  }
  if (!credentials) return Promise.resolve(false);
  if (running) return running;
  if (!force && Date.now() - lastTry < 60_000) return Promise.resolve(false);

  lastTry = Date.now();
  running = (async () => {
    try {
      const fcm_token = await getFcmToken();
      const res = await loginRequest({ ...credentials, type: ACCOUNT_TYPE_VALUES[0], fcm_token });
      if (!res?.token) return false;
      setAuth({ token: res.token, user: res.user });
      credentials = null;
      return true;
    } catch {
      return false; // 403: still under review
    } finally {
      running = null;
    }
  })();
  return running;
};
