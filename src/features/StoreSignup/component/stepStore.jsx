import { useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import i18next from "i18next";
import { ChevronDown, ImagePlus, Info, Pencil } from "lucide-react";
import PrimaryButton from "@/component/ux/primaryButton";
import { useCategories } from "@/features/Store/hook/useStore";
import { useLegalContent } from "@/features/Legal/hook/useLegalContent";
import { Field, StepHeader } from "./ui";
import { fieldClass } from "./fieldClass";
import { previewUrl } from "./fileUrl";

const t = (key) => i18next.t(`storeSignup.${key}`);

// Store image: dashed drop area, preview, "change image" (like the app)
const ImagePicker = ({ value, onChange, hasError }) => {
  const inputRef = useRef(null);
  const preview = previewUrl(value);

  const pickFile = (file) => file && onChange(file);

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pickFile(e.dataTransfer.files?.[0]);
      }}
      className={`relative h-48 md:h-56 rounded-2xl overflow-hidden border-2 border-dashed ${
        hasError ? "border-red-400" : "border-primary/50"
      } bg-white`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => pickFile(e.target.files?.[0])}
      />
      {preview ? (
        <>
          <img src={preview} alt="" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-3 start-3 inline-flex items-center gap-2 h-9 px-4 rounded-full bg-black/70 text-white text-sm cursor-pointer hover:bg-black/80"
          >
            <Pencil size={15} />
            {t("store.change_image")}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="size-full flex flex-col items-center justify-center gap-2 text-primary cursor-pointer hover:bg-[#F4F8F7]"
        >
          <ImagePlus size={34} strokeWidth={1.5} />
          <span className="font-semibold">{t("store.add_image")}</span>
          <span className="text-xs text-[#6B7280]">{t("store.image_hint")}</span>
        </button>
      )}
    </div>
  );
};

// Step 3 of 4 — "تفاصيل المتجر"
const StepStore = ({ onNext, onBack }) => {
  // Commission note: `commission` from GET /v2/legal-content (edited by the admin)
  const commission = useLegalContent().data?.commission?.trim();
  const { register, control, formState: { errors } } = useFormContext();
  const categories = useCategories(); // GET /v2/categories (main categories)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <StepHeader title={t("store.title")} step={3} onBack={onBack} />

      <Field id="store_name" label={t("store.store_name")} error={errors.store_name?.message}>
        <input id="store_name" className={fieldClass(!!errors.store_name)} {...register("store_name")} />
      </Field>

      <Field id="category_id" label={t("store.category")} error={errors.category_id?.message}>
        <div className="relative">
          <select
            id="category_id"
            className={`${fieldClass(!!errors.category_id)} appearance-none cursor-pointer pe-10`}
            {...register("category_id")}
          >
            <option value="">{categories.isLoading ? t("loading") : t("store.choose_category")}</option>
            {(categories.data || []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[#6B7280]" />
        </div>
      </Field>

      <Field label={t("store.image")} error={errors.image?.message}>
        <Controller
          name="image"
          control={control}
          render={({ field }) => (
            <ImagePicker value={field.value} onChange={field.onChange} hasError={!!errors.image} />
          )}
        />
      </Field>

      <Field id="about" label={t("store.about")} optional error={errors.about?.message}>
        <textarea
          id="about"
          rows={4}
          placeholder={t("store.about_placeholder")}
          className={`${fieldClass(!!errors.about)} h-auto py-3 resize-none`}
          {...register("about")}
        />
      </Field>

      {commission && (
        <p className="flex gap-3 items-start rounded-2xl bg-[#E4EEED] text-[#4B5563] text-sm leading-relaxed px-4 py-3.5">
          <Info size={18} className="shrink-0 mt-0.5 text-primary" />
          <span className="whitespace-pre-line">{commission}</span>
        </p>
      )}

      <PrimaryButton type="submit" className="w-full mt-3 !h-14 !rounded-2xl">
        {i18next.t("signUp.next")}
      </PrimaryButton>
    </form>
  );
};

export default StepStore;
