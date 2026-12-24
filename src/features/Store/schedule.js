import i18next from "i18next";

// The day names the API uses, in the order it returns them
export const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

// "monday" -> "Monday" / "الاثنين" (from the browser, nothing to translate by hand)
export const dayLabel = (day) =>
  new Intl.DateTimeFormat(i18next.language?.startsWith("ar") ? "ar" : "en", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2024, 0, 1 + WEEK_DAYS.indexOf(day)))); // 1 Jan 2024 = Monday

// API days -> the 7 rows of the form (a day with quantity 0 is switched off)
export const toFormDays = (days = []) =>
  WEEK_DAYS.map((day) => {
    const d = days.find((x) => x.day === day);
    const enabled = Number(d?.quantity) > 0;
    return {
      day,
      enabled,
      quantity: enabled ? String(d.quantity) : "",
      from: (enabled && d.from) || "",
      to: (enabled && d.to) || "",
    };
  });

// Form rows -> API: only the days that have an offer
export const toApiSchedule = (days) =>
  days
    .filter((d) => d.enabled)
    .map(({ day, quantity, from, to }) => ({ day, quantity: Number(quantity), from, to }));
