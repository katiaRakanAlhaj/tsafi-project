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

// <input type="datetime-local"> value -> "YYYY-MM-DD HH:mm:00" (API format)
export const toApiDateTime = (value) =>
  value ? `${value.replace("T", " ")}:00`.slice(0, 19) : "";
