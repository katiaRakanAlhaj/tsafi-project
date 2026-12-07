import { initializeApp, getApps } from "firebase/app";
import {
  getMessaging,
  getToken,
  deleteToken,
  onMessage,
  isSupported,
} from "firebase/messaging";

// Values come from .env (VITE_FIREBASE_*)
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
};
const VAPID_KEY = env.VITE_FIREBASE_VAPID_KEY;

const isConfigured = () =>
  !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId && VAPID_KEY);

const app = () => getApps()[0] || initializeApp(firebaseConfig);

let messagingPromise;
const getMessagingSafe = () => {
  if (!messagingPromise) {
    messagingPromise = (async () => {
      if (!isConfigured()) return null;
      if (typeof window === "undefined" || !("Notification" in window)) return null;
      if (!("serviceWorker" in navigator)) return null;
      if (!(await isSupported().catch(() => false))) return null;
      return getMessaging(app());
    })();
  }
  return messagingPromise;
};

// The service worker shows notifications while the site is closed.
// Its config is passed in the URL so the values live only in .env.
let swPromise;
const registerServiceWorker = () => {
  if (!swPromise) {
    // Only the Firebase config — NOT the language. If the URL changed with the
    // language, every EN/AR switch would replace the service worker and the
    // browser could stop receiving pushes until the next login.
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(firebaseConfig).filter(([, v]) => v)),
    );
    swPromise = navigator.serviceWorker.register(`/firebase-messaging-sw.js?${params}`);
  }
  return swPromise;
};

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

/**
 * Returns this browser's FCM token, or null.
 * ask=true asks for notification permission if the user hasn't decided yet
 * (call it from a click, e.g. the login button).
 * Never throws and never blocks for long — login must not depend on it.
 */
export const getFcmToken = async ({ ask = false } = {}) => {
  try {
    const messaging = await getMessagingSafe();
    if (!messaging) return null;

    let permission = Notification.permission;
    if (permission === "default" && ask) permission = await Notification.requestPermission();
    if (permission !== "granted") return null;

    const serviceWorkerRegistration = await registerServiceWorker();
    return await withTimeout(
      getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration }),
      8000,
    );
  } catch (e) {
    if (import.meta.env.DEV) console.warn("[fcm] token not available:", e);
    return null;
  }
};

// Called on logout so this browser stops receiving the store's notifications.
// IMPORTANT: deleteToken() alone makes Firebase register its OWN default service
// worker (without our config), which replaces ours and breaks every push after
// that ("Missing App configuration value: projectId"). Calling getToken() with
// OUR registration first makes Firebase use our service worker for the delete.
export const deleteFcmToken = async () => {
  try {
    const messaging = await getMessagingSafe();
    if (!messaging || Notification.permission !== "granted") return;
    const serviceWorkerRegistration = await registerServiceWorker();
    await withTimeout(getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration }), 8000);
    await deleteToken(messaging);
  } catch {
    /* ignore */
  }
};

// Messages that arrive while the site is open. Returns an unsubscribe function.
export const listenForegroundMessages = async (callback) => {
  const messaging = await getMessagingSafe();
  if (!messaging || Notification.permission !== "granted") return () => {};
  await registerServiceWorker().catch(() => null);
  return onMessage(messaging, callback);
};

// Show a real Chrome/Windows notification (even while the site is open — FCM
// only shows them by itself when the site is in the background).
// Clicking it is handled by public/firebase-messaging-sw.js (opens the order).
export const showSystemNotification = async ({ title, body, data = {} }) => {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const registration = await registerServiceWorker();
    await registration.showNotification(title || "Tsafi", {
      body: body || "",
      icon: "/favicon.svg",
      badge: "/favicon.svg",
      tag: orderIdOf(data) ? `order-${orderIdOf(data)}` : undefined, // one per order, no duplicates
      data,
    });
  } catch {
    /* ignore — the in-page toast is still shown */
  }
};

// The order a notification is about — the backend may name it differently
export const orderIdOf = (data = {}) =>
  data.order_id ?? data.orderId ?? data.id_order ?? data.order?.id ?? null;

// Where a notification should open: the order page if it has an order id, else the orders list
export const notificationPath = (data = {}, lang = "ar") => {
  const id = orderIdOf(data);
  return id ? `/${lang}/Store/Orders/${id}` : `/${lang}/Store/Orders`;
};
