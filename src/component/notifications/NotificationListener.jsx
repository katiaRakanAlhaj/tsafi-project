import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Bell, X } from "lucide-react";
import {
  listenForegroundMessages,
  notificationPath,
  orderIdOf,
  showSystemNotification,
} from "@/lib/firebase";
import { useIsLoggedIn } from "@/utils/auth";
import { isPushEnabled } from "@/lib/pushPreference";
import {
  NOTIFICATIONS_KEY,
  useNotifications,
} from "@/features/Notifications/hook/useNotifications";

/**
 * Notifications that arrive while the site is OPEN (closed-site ones are shown
 * by public/firebase-messaging-sw.js).
 * Expected message (as in Postman "إرسال بيانات إشعار للمستخدم"):
 *   { notification: { title, body }, data: { order_id, type } }
 */
const NotificationListener = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const queryClient = useQueryClient();
  const loggedIn = useIsLoggedIn();

  // The ONE place that polls GET /v2/notifications (every minute, only while the tab is visible).
  // All bells share this data, so the page makes a single request each time.
  useNotifications({ poll: true });

  // Logged out (button, or the server said the session is gone):
  // drop the previous account's data so the next account never sees it.
  useEffect(() => {
    if (loggedIn) return;
    ["notifications", "store-orders", "store-order", "store-offers", "store-info", "store-parent-category"].forEach(
      (key) => queryClient.removeQueries({ queryKey: [key] }),
    );
  }, [loggedIn, queryClient]);

  useEffect(() => {
    if (!loggedIn) return undefined;
    let unsubscribe = () => {};
    let active = true;

    listenForegroundMessages((payload) => {
      const data = payload?.data || {};
      const title = payload?.notification?.title || data.title || "Tsafi";
      const body = payload?.notification?.body || data.body || data.message || "";
      const path = notificationPath(data, lang || "ar");

      // New / updated order -> refresh the orders, the order page and the bell list
      queryClient.invalidateQueries({ queryKey: ["store-orders"] });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      if (orderIdOf(data)) queryClient.invalidateQueries({ queryKey: ["store-order"] });

      // Switched off with "تفعيل الإشعارات" -> keep the list fresh, but no popup
      if (!isPushEnabled()) return;

      // Chrome / Windows notification (also while the site is open)
      showSystemNotification({ title, body, data });

      toast.custom(
        (t) => (
          <div
            className={`w-[min(92vw,24rem)] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-black/5 p-4 flex gap-3 ${
              t.visible ? "animate-[fadeIn_.2s_ease-out]" : "opacity-0"
            }`}
          >
            <span className="shrink-0 size-10 rounded-full bg-[#E8F3F1] text-primary flex items-center justify-center">
              <Bell size={19} />
            </span>
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                navigate(path);
              }}
              className="min-w-0 flex-1 text-start cursor-pointer"
            >
              <p className="font-bold text-[#1F2A37] truncate" dir="auto">{title}</p>
              {body && (
                <p className="text-sm text-[#6B7280] mt-0.5 line-clamp-2" dir="auto">{body}</p>
              )}
            </button>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              aria-label="Close"
              className="shrink-0 self-start text-[#9CA3AF] hover:text-[#374151] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        ),
        { duration: 8000, position: "top-center" },
      );
    }).then((off) => {
      if (active) unsubscribe = off;
      else off();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loggedIn, lang, navigate, queryClient]);

  return null;
};

export default NotificationListener;
