import { deleteFcmToken, getFcmToken } from "./firebase";

// "Enable notifications" switch.
// On  = browser permission granted AND the user didn't switch it off here.
// Off = we delete this browser's FCM token, so pushes stop reaching it.
const KEY = "push_enabled";

const readPref = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const writePref = (v) => {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* ignore */
  }
};

export const pushSupported = () =>
  typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;

export const browserPermission = () => (pushSupported() ? Notification.permission : "unsupported");

// The user turned the switch off on this browser
export const pushSwitchedOff = () => readPref() === "off";

export const isPushEnabled = () => browserPermission() === "granted" && readPref() !== "off";

// Returns "on" | "blocked" (browser said no) | "unsupported" | "failed"
export const enablePush = async () => {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const token = await getFcmToken({ ask: true });
  if (Notification.permission === "denied") return "blocked";
  if (!token) return "failed";
  writePref("on");
  return "on";
};

export const disablePush = async () => {
  writePref("off");
  await deleteFcmToken();
};
