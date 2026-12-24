import i18next from "i18next";

const locale = () => (i18next.language?.startsWith("ar") ? "ar-SY" : "en-US");

// 200 -> "200.00 ل.س"  /  "SYP 200.00"
export const formatPrice = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  const amount = n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return i18next.language?.startsWith("ar") ? `${amount} ل.س` : `SYP ${amount}`;
};

const parseDate = (value) => {
  if (!value) return null;
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
};

// "2026-11-04 13:18:00" -> "01:18 PM"
export const formatTime = (value) => {
  const d = parseDate(value);
  return d
    ? d.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })
    : "";
};

// "2026-11-04 13:18:00" -> "4 Nov 2026, 01:18 PM"
export const formatDateTime = (value) => {
  const d = parseDate(value);
  return d
    ? d.toLocaleString(locale(), {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
};

// "2026-11-01T10:00:00Z" -> "35d" / "منذ 35 يوماً"  (short, like the notification list)
export const formatTimeAgo = (value) => {
  const d = parseDate(value);
  if (!d) return "";
  const seconds = Math.round((d.getTime() - Date.now()) / 1000);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: "auto", style: "short" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(0, "minute");
};

// <input type="datetime-local"> value -> "YYYY-MM-DD HH:mm" (/v3/meals/add)
export const toApiMinute = (value) => (value ? value.replace("T", " ").slice(0, 16) : "");

// <input type="datetime-local"> value -> "YYYY-MM-DD HH:mm:00" (/meals/repost-offer)
export const toApiDateTime = (value) =>
  value ? `${value.replace("T", " ")}:00`.slice(0, 19) : "";
