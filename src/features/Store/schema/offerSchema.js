import { z } from "zod";
import i18next from "i18next";

const t = (key) => i18next.t(`store.add.errors.${key}`);

// Numbers come from <input> as strings — convert, and treat "" as missing.
const toNumber = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));

const amount = (requiredKey) =>
  z.preprocess(toNumber, z.number({ error: t(requiredKey) }).positive(t("positive")));

const quantity = () =>
  z.preprocess(
    toNumber,
    z.number({ error: t("quantity") }).int(t("quantity")).positive(t("positive")),
  );

const category = () => z.preprocess(toNumber, z.number({ error: t("category") }));
const description = () => z.string().trim().min(1, t("description"));

const priceFields = () => ({
  price_before: amount("price_before"),
  price_after: amount("price_after"),
  notes: z.string().trim().optional(),
});

const baseFields = () => ({
  description: description(),
  ...priceFields(),
  quantity: quantity(),
  start_time: z.string().min(1, t("start_time")),
  end_time: z.string().min(1, t("end_time")),
});

const withPriceRule = (schema) =>
  schema.refine((d) => d.price_after < d.price_before, {
    message: t("price_order"),
    path: ["price_after"],
  });

const withRules = (schema) =>
  withPriceRule(schema)
    .refine((d) => !d.start_time || !d.end_time || d.end_time > d.start_time, {
      message: t("time_order"),
      path: ["end_time"],
    });

// Add offer: needs a subcategory, and /v3/meals/add only accepts a start time in the future
export const offerSchema = () =>
  withRules(
    z.object({
      category_id: category(),
      ...baseFields(),
    }),
  ).refine((d) => !d.start_time || new Date(d.start_time) > new Date(), {
    message: t("start_future"),
    path: ["start_time"],
  });

// Repost offer: same meal, so no category
export const repostSchema = () => withRules(z.object(baseFields()));


// Weekly schedule: a day that is switched on needs a quantity and valid hours
const dayRow = () =>
  z
    .object({
      day: z.string(),
      enabled: z.boolean(),
      quantity: z.string(),
      from: z.string(),
      to: z.string(),
    })
    .superRefine((d, ctx) => {
      if (!d.enabled) return;
      const issue = (path, key) => ctx.addIssue({ code: "custom", path: [path], message: t(key) });
      const count = Number(d.quantity);
      if (!d.quantity || !Number.isInteger(count)) issue("quantity", "quantity");
      else if (count <= 0) issue("quantity", "positive");
      if (!d.from) issue("from", "start_time");
      if (!d.to) issue("to", "end_time");
      else if (d.from && d.to <= d.from) issue("to", "time_order"); // "HH:mm" compares as text
    });

// Add weekly offer (category + description) / edit a schedule (without those two)
export const weeklySchema = ({ withCategory, withDescription }) =>
  withPriceRule(
    z.object({
      ...(withCategory ? { category_id: category() } : {}),
      ...(withDescription ? { description: description() } : {}),
      ...priceFields(),
      days: z.array(dayRow()).refine((days) => days.some((d) => d.enabled), t("days")),
    }),
  );
