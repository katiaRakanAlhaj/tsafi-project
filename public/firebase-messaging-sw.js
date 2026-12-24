/* Firebase Cloud Messaging service worker.
 * Shows notifications while the site is closed or in the background,
 * and opens the right page when one is clicked.
 * The Firebase config is passed in this file's URL by src/lib/firebase.js
 * (so the values live only in .env).
 */

// Must be registered BEFORE the Firebase scripts so we handle the click ourselves.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  // FCM keeps the message's `data` under FCM_MSG when it shows the notification itself
  const raw = event.notification.data || {};
  const data = (raw.FCM_MSG && raw.FCM_MSG.data) || raw;
  const orderId = data.order_id || data.orderId || data.id_order || (data.order && data.order.id);

  // Open in the site's current language (from an open tab), else the browser's language
  const savedLang = (self.navigator.language || "").toLowerCase().startsWith("en") ? "en" : "ar";
  const pathFor = (lang) =>
    orderId ? `/${lang}/Store/Orders/${orderId}` : `/${lang}/Store/Orders`;

  event.waitUntil(
    (async () => {
      const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
      const tab = list.find((c) => c.url.startsWith(self.location.origin));

      if (tab) {
        const lang = (new URL(tab.url).pathname.split("/")[1] || savedLang).replace(/[^a-z]/g, "") || savedLang;
        const url = new URL(pathFor(lang), self.location.origin).href;
        try {
          await tab.focus();
          if (!orderId) {
            // e.g. "your store was approved": the page handles it without a reload
            tab.postMessage({ type: "tsafi:notification-click" });
            return;
          }
          // navigate() only works on tabs this worker controls; fall back to a new tab
          await tab.navigate(url);
          return;
        } catch {
          return clients.openWindow(url);
        }
      }
      return clients.openWindow(new URL(pathFor(savedLang), self.location.origin).href);
    })(),
  );
});

const params = new URL(self.location).searchParams;

// Registered without our config (e.g. by Firebase's default registration)?
// Then do nothing instead of crashing — the site registers the right one again.
if (params.get("projectId") && params.get("appId")) {
  importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");

  firebase.initializeApp({
    apiKey: params.get("apiKey"),
    authDomain: params.get("authDomain"),
    projectId: params.get("projectId"),
    storageBucket: params.get("storageBucket"),
    messagingSenderId: params.get("messagingSenderId"),
    appId: params.get("appId"),
  });

  const messaging = firebase.messaging();

  // Messages with a `notification` part are shown by FCM automatically.
  // Data-only messages are shown here.
  messaging.onBackgroundMessage((payload) => {
    if (payload.notification) return;
    const data = payload.data || {};
    self.registration.showNotification(data.title || "Tsafi", {
      body: data.body || data.message || "",
      icon: "/favicon.svg",
      data,
    });
  });
}

// Take over right away when a fixed version replaces a broken one
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
