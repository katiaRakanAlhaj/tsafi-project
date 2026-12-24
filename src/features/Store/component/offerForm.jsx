import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import i18next from "i18next";
import PrimaryButton from "@/component/ux/primaryButton";
import { Spinner } from "@/component/ux/formField";
import CategoryPicker from "./categoryPicker";
import WeekDaysField from "./weekDaysField";
import { offerSchema, repostSchema, weeklySchema } from "../schema/offerSchema";
import { toFormDays } from "../schedule";

const t = (key) => i18next.t(`store.add.${key}`);

const fieldClass = (hasError) =>
  `w-full h-12 bg-white rounded-2xl px-4 text-[#1F2A37] placeholder-[#B6B6B6] border transition-colors focus:outline-0 focus:border-primary ${
    hasError ? "border-red-400" : "border-transparent"
  }`;

const Field = ({ id, label, required, error, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold text-[#374151] mb-2">
      {label}
      {required && <span className="text-[#d22e2e]"> *</span>}
    </label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const EMPTY = {
  category_id: "",
  description: "",
  price_before: "",
  price_after: "",
  quantity: "",
  notes: "",
  start_time: "",
  end_time: "",
  days: toFormDays(), // weekly only
};

// Shared form for "إضافة عرض", "تجديد وإعادة نشر العرض" and "تعديل الجدول الأسبوعي".
// withCategory: show the category picker (add only).
// weekly: days of the week instead of one quantity + start / end time.
const OfferForm = ({
  withCategory = false,
  withDescription = true,
  weekly = false,
  defaultValues,
  submitLabel,
  isPending,
  onSubmit,
}) => {
  const schema = () => {
    if (weekly) return weeklySchema({ withCategory, withDescription });
    return withCategory ? offerSchema() : repostSchema();
  };
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema()),
    defaultValues: { ...EMPTY, ...defaultValues },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-[#FBFAF8] rounded-3xl p-5 md:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06)] flex flex-col gap-6"
    >
      {withCategory && (
        <div>
          <p className="text-sm font-semibold text-[#374151] mb-3">
            {t("category")}
            <span className="text-[#d22e2e]"> *</span>
          </p>
          <Controller
            name="category_id"
            control={control}
            render={({ field }) => (
              <CategoryPicker
                value={field.value}
                onChange={field.onChange}
                error={errors.category_id?.message}
              />
            )}
          />
        </div>
      )}

      {withDescription && (
        <Field id="description" label={t("description")} required error={errors.description?.message}>
          <textarea
            id="description"
            rows={4}
            placeholder={t("description")}
            className={`${fieldClass(!!errors.description)} h-auto py-3 resize-none`}
            {...register("description")}
          />
        </Field>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <Field id="price_before" label={t("price_before")} required error={errors.price_before?.message}>
          <input
            id="price_before"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="200.00"
            className={fieldClass(!!errors.price_before)}
            {...register("price_before")}
          />
        </Field>
        <Field id="price_after" label={t("price_after")} required error={errors.price_after?.message}>
          <input
            id="price_after"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="150.00"
            className={fieldClass(!!errors.price_after)}
            {...register("price_after")}
          />
        </Field>

        {!weekly && (
          <Field id="quantity" label={t("quantity")} required error={errors.quantity?.message}>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="10"
              className={fieldClass(!!errors.quantity)}
              {...register("quantity")}
            />
          </Field>
        )}
        <Field id="notes" label={t("notes")} error={errors.notes?.message}>
          <input
            id="notes"
            placeholder={t("notes_placeholder")}
            className={fieldClass(!!errors.notes)}
            {...register("notes")}
          />
        </Field>

        {!weekly && (
          <>
            <Field id="start_time" label={t("start_time")} required error={errors.start_time?.message}>
              <input
                id="start_time"
                type="datetime-local"
                className={fieldClass(!!errors.start_time)}
                {...register("start_time")}
              />
            </Field>
            <Field id="end_time" label={t("end_time")} required error={errors.end_time?.message}>
              <input
                id="end_time"
                type="datetime-local"
                className={fieldClass(!!errors.end_time)}
                {...register("end_time")}
              />
            </Field>
          </>
        )}
      </div>

      {weekly && (
        <div>
          <p className="text-sm font-semibold text-[#374151]">
            {i18next.t("store.schedule.days")}
            <span className="text-[#d22e2e]"> *</span>
          </p>
          <p className="text-xs text-[#6B7280] mt-1 mb-3">{i18next.t("store.schedule.days_hint")}</p>
          <Controller
            name="days"
            control={control}
            render={({ field }) => (
              <WeekDaysField value={field.value} onChange={field.onChange} errors={errors.days} />
            )}
          />
          {(errors.days?.message || errors.days?.root?.message) && (
            <p className="text-red-500 text-xs mt-2">{errors.days.message || errors.days.root.message}</p>
          )}
        </div>
      )}

      <PrimaryButton type="submit" disabled={isPending} className="w-full !h-14 !rounded-2xl mt-2">
        {isPending ? <Spinner /> : submitLabel}
      </PrimaryButton>
    </form>
  );
};

export default OfferForm;
