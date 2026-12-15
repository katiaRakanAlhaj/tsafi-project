import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Image as ImageIcon } from "lucide-react";
import { previewUrl } from "./fileUrl";
import i18next from "i18next";
import PrimaryButton from "@/component/ux/primaryButton";
import { Spinner } from "@/component/ux/formField";
import { useCategories } from "@/features/Store/hook/useStore";
import { StepHeader } from "./ui";
import { useGovernorates } from "../hook/useSignupData";

const t = (key) => i18next.t(`storeSignup.${key}`);

// Store image thumbnail; if it can't load, an image icon instead of the browser's broken-image icon
const StoreThumb = ({ src }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return (
      <span className="size-11 rounded-xl bg-[#E8F3F1] text-primary flex items-center justify-center shrink-0">
        <ImageIcon size={20} />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailedSrc(src)}
      className="size-11 rounded-xl object-cover shrink-0"
    />
  );
};

const Row = ({ label, value, onEdit, children }) => (
  <div className="flex items-center justify-between gap-4 bg-white rounded-2xl px-5 py-4 border border-black/5">
    <div className="min-w-0 flex-1">
      <p className="text-xs text-[#6B7280]">{label}</p>
      <div className="mt-1 font-semibold text-[#1F2A37] break-words" dir="auto">
        {children || value || "—"}
      </div>
    </div>
    <button
      type="button"
      onClick={onEdit}
      className="shrink-0 text-sm font-bold text-primary hover:underline cursor-pointer"
    >
      {t("review.edit")}
    </button>
  </div>
);

// Step 4 of 4 — "مراجعة المعلومات": every section with "تعديل" (edit) -> its step
const StepReview = ({ onSubmit, onBack, onEdit, submitting }) => {
  const { getValues } = useFormContext();
  const v = getValues();
  const categories = useCategories();
  const governorates = useGovernorates(v.country_id);

  const categoryName = (categories.data || []).find((c) => String(c.id) === String(v.category_id))?.name;
  const governorateName = (governorates.data || []).find((g) => String(g.id) === String(v.governorate_id))?.name;

  const imageUrl = previewUrl(v.image);

  return (
    <div className="flex flex-col gap-4">
      <StepHeader title={t("review.title")} step={4} onBack={onBack} />

      <Row label={t("review.store")} onEdit={() => onEdit("store")}>
        <span className="flex items-center gap-3">
          <StoreThumb src={imageUrl} />
          <span>{v.store_name}</span>
        </span>
      </Row>
      <Row label={t("review.owner")} value={v.owner_name} onEdit={() => onEdit("account")} />
      <Row label={t("review.mobile")} onEdit={() => onEdit("phone")}>
        <span dir="ltr">+{v.mobile}</span>
      </Row>
      <Row
        label={t("review.location")}
        value={[governorateName, v.address].filter(Boolean).join("، ")}
        onEdit={() => onEdit("location")}
      />
      <Row label={t("review.category")} value={categoryName} onEdit={() => onEdit("store")} />

      <PrimaryButton
        type="button"
        onClick={onSubmit}
        disabled={submitting}
        className="w-full mt-4 !h-14 !rounded-2xl"
      >
        {submitting ? <Spinner /> : t("review.submit")}
      </PrimaryButton>
    </div>
  );
};

export default StepReview;
