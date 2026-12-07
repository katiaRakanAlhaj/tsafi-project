import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bell, CheckCheck, Package, BellOff } from "lucide-react";
import toast from "react-hot-toast";
import i18next from "i18next";
import { useMarkRead, useNotifications } from "@/features/Notifications/hook/useNotifications";
import {
  browserPermission,
  disablePush,
  enablePush,
  isPushEnabled,
  pushSupported,
} from "@/lib/pushPreference";
import { getFcmToken, notificationPath, showSystemNotification } from "@/lib/firebase";
import { formatTimeAgo } from "@/utils/format";

const t = (key, opts) => i18next.t(`notifications.${key}`, opts);

// On/off switch
const Switch = ({ checked, onChange, disabled, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative shrink-0 w-12 h-7 rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait ${
      checked ? "bg-[#22C55E]" : "bg-[#D1D5DB]"
    }`}
  >
    <span
      className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${
        checked ? "start-6" : "start-1"
      }`}
    />
  </button>
);

/**
 * Bell with unread badge + dropdown list (GET /v2/notifications),
 * "mark all as read" and the "enable notifications" switch.
 * variant: "dark" = on the green header (white bell), "light" = on a light background.
 */
const NotificationBell = ({ variant = "dark" }) => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(isPushEnabled);
  const [switching, setSwitching] = useState(false);
  const ref = useRef(null);

  const { data, isLoading, isError, refetch } = useNotifications();
  const markRead = useMarkRead();
  const items = data?.items || [];
  const unread = data?.unread || 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openItem = (n) => {
    if (!n.isRead) markRead.mutate({ id: n.id });
    setOpen(false);
    navigate(notificationPath({ order_id: n.orderId }, lang || "ar"));
  };

  const toggle = async () => {
    setSwitching(true);
    if (enabled) {
      await disablePush();
      setEnabled(false);
      toast.success(t("turned_off"));
    } else {
      const result = await enablePush();
      setEnabled(result === "on");
      if (result === "on") toast.success(t("turned_on"));
      else if (result === "blocked") toast.error(t("blocked"), { duration: 6000 });
      else toast.error(t("failed"));
    }
    setSwitching(false);
  };

  const bellClass =
    variant === "dark"
      ? "text-white hover:bg-white/10"
      : "text-[#1F2A37] hover:bg-black/5";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread ? t("bell_unread", { count: unread }) : t("title")}
        className={`relative size-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${bellClass}`}
      >
        <Bell size={22} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -end-0.5 min-w-5 h-5 px-1 rounded-full bg-[#EF4444] text-white text-[0.7rem] font-bold flex items-center justify-center ring-2 ring-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("title")}
          className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:top-auto sm:end-0 sm:mt-3 sm:w-[24rem] z-50 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-black/5 overflow-hidden flex flex-col max-h-[min(75vh,34rem)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-black/5">
            <h2 className="font-bold text-lg text-[#1F2A37]">{t("title")}</h2>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={() => markRead.mutate({})}
                  disabled={markRead.isPending}
                  className="inline-flex items-center gap-1 text-sm text-[#6B7280] hover:text-primary cursor-pointer disabled:opacity-50"
                >
                  <CheckCheck size={16} />
                  {t("mark_all")}
                </button>
              )}
              {unread > 0 && (
                <span className="min-w-6 h-6 px-1.5 rounded-full bg-[#1F2A37] text-white text-xs font-bold flex items-center justify-center">
                  {unread}
                </span>
              )}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 flex flex-col gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-16 rounded-xl bg-[#F4F5F4] animate-pulse" />
                ))}
              </div>
            ) : isError ? (
              <div className="p-8 text-center">
                <p className="text-sm text-[#6B7280]">{t("load_error")}</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-3 text-sm font-semibold text-primary underline cursor-pointer"
                >
                  {i18next.t("errorMessage.errorRetryButton")}
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="p-10 flex flex-col items-center text-center">
                <span className="size-14 rounded-full bg-[#E8F3F1] text-primary flex items-center justify-center">
                  <BellOff size={24} />
                </span>
                <p className="mt-3 text-sm text-[#6B7280]">{t("empty")}</p>
              </div>
            ) : (
              <ul>
                {items.map((n, i) => (
                  <li key={n.id ?? i}>
                    <button
                      type="button"
                      onClick={() => openItem(n)}
                      className={`w-full flex gap-3 px-5 py-4 text-start border-b border-black/5 cursor-pointer transition-colors ${
                        n.isRead ? "bg-white hover:bg-[#FAFAF9]" : "bg-[#F1F6FB] hover:bg-[#E9F1F9]"
                      }`}
                    >
                      <span className="shrink-0 size-9 rounded-xl bg-[#FDF3E7] text-[#B7791F] flex items-center justify-center">
                        <Package size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="font-bold text-[#1F2A37] text-[0.95rem]" dir="auto">
                            {n.title || t("untitled")}
                          </span>
                          {!n.isRead && <span className="shrink-0 mt-1.5 size-2 rounded-full bg-[#3B82F6]" />}
                        </span>
                        {n.body && (
                          <span className="block text-sm text-[#6B7280] mt-0.5 line-clamp-2" dir="auto">
                            {n.body}
                          </span>
                        )}
                        {n.createdAt && (
                          <span className="block text-xs text-[#9CA3AF] mt-2">
                            {formatTimeAgo(n.createdAt)}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Enable notifications */}
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-black/5 bg-white">
            <div className="min-w-0">
              <p className="text-sm text-[#374151]">{t("enable")}</p>
              {!pushSupported() ? (
                <p className="text-xs text-[#9CA3AF]">{t("unsupported")}</p>
              ) : browserPermission() === "denied" ? (
                <p className="text-xs text-[#d22e2e]">{t("blocked_short")}</p>
              ) : null}
            </div>
            <Switch
              checked={enabled}
              onChange={toggle}
              disabled={switching || !pushSupported()}
              label={t("enable")}
            />
          </div>

          {/* Development only: copy this browser's FCM token to send a test
              notification from Firebase Console → Messaging → "Send test message" */}
          {/* Development only: show a Chrome notification right now, without Firebase.
              If this doesn't appear, the problem is Chrome/Windows settings, not the code. */}
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={async () => {
                const regs = (await navigator.serviceWorker?.getRegistrations()) || [];
                const swUrl = regs[0]?.active?.scriptURL || "";
                const report = {
                  permission: browserPermission(),
                  switchOn: isPushEnabled(),
                  serviceWorker: regs.length,
                  // must be true, otherwise pushes from Google can't be received
                  serviceWorkerHasConfig: swUrl.includes("projectId="),
                };
                console.info("[notifications] diagnostics:", report);
                if (report.permission !== "granted") {
                  return toast.error(`Permission is "${report.permission}" — allow notifications from the 🔒 icon`);
                }
                await showSystemNotification({
                  title: "Tsafi — test",
                  body: "If you see this, Chrome notifications work ✅",
                  data: {},
                });
                toast.success("Test notification sent to Chrome");
              }}
              className="px-5 py-2.5 text-xs text-start text-[#6B7280] bg-[#FAFAF9] border-t border-black/5 hover:text-primary cursor-pointer"
            >
              🔔 Show test notification (dev only)
            </button>
          )}

          {import.meta.env.DEV && enabled && (
            <button
              type="button"
              onClick={async () => {
                const token = await getFcmToken();
                if (!token) return toast.error(t("failed"));
                try {
                  await navigator.clipboard.writeText(token);
                  toast.success("FCM token copied");
                } catch {
                  console.info("[fcm] token:", token);
                  toast("FCM token printed in the console");
                }
              }}
              className="px-5 py-2.5 text-xs text-start text-[#6B7280] bg-[#FAFAF9] border-t border-black/5 hover:text-primary cursor-pointer"
            >
              🧪 Copy FCM token (dev only)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
