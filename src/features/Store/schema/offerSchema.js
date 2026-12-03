import { z } from "zod";
import i18next from "i18next";

const t = (key) => i18next.t(`store.add.errors.${key}`);

// Numbers come from <input> as strings — convert, and treat "" as missing.
const toNumber = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));

const amount = (requiredKey) =>
  z.preprocess(toNumber, z.number({ error: t(requiredKey) }).positive(t("positive")));

const baseFields = () => ({
  description: z.string().trim().min(1, t("description")),
  price_before: amount("price_before"),
  price_after: amount("price_after"),
  quantity: z.preprocess(
    toNumber,
    z.number({ error: t("quantity") }).int(t("quantity")).positive(t("positive")),
  ),
  notes: z.string().trim().optional(),
  start_time: z.string().min(1, t("start_time")),
  end_time: z.string().min(1, t("end_time")),
});

const withRules = (schema) =>
  schema
    .refine((d) => d.price_after < d.price_before, {
      message: t("price_order"),
      path: ["price_after"],
    })
    .refine((d) => !d.start_time || !d.end_time || d.end_time > d.start_time, {
      message: t("time_order"),
      path: ["end_time"],
    });

// Add offer: needs a subcategory
export const offerSchema = () =>
  withRules(
    z.object({
      category_id: z.preprocess(toNumber, z.number({ error: t("category") })),
      ...baseFields(),
    }),
  );

// Repost offer: same meal, so no category
export const repostSchema = () => withRules(z.object(baseFields()));
