import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { X } from "lucide-react";
import { getErrorMessage } from "@/api/unwrap";
import { SegmentedTabs } from "@/component/store/ui";
import OfferForm from "@/features/Store/component/offerForm";
import { useAddOffer } from "@/features/Store/hook/useStore";
import { toApiSchedule } from "@/features/Store/schedule";
import { toApiMinute } from "@/utils/format";

const t = (key) => i18next.t(`store.add.${key}`);

// "إضافة عرض" — POST /v3/meals/add, one time or every week
const AddOffer = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const offersPath = `/${lang || "ar"}/Store/Offers`;

  const [weekly, setWeekly] = useState(false);

  const { mutate, isPending } = useAddOffer({
    onSuccess: (res) => {
      toast.success(res?.message || t("success"));
      // `schedule` is null for a one-time offer
      navigate(res?.schedule ? `${offersPath}?tab=weekly` : offersPath);
    },
    onError: (error) => toast.error(getErrorMessage(error, t("failed"))),
  });

  const onSubmit = (v) => {
    const body = {
      category_id: v.category_id,
      description: v.description,
      price_before: v.price_before,
      price_after: v.price_after,
    };
    if (v.notes) body.notes = v.notes;
    if (weekly) {
      mutate({ ...body, schedule: toApiSchedule(v.days) });
      return;
    }
    mutate({
      ...body,
      quantity: v.quantity,
      start_time: toApiMinute(v.start_time),
      end_time: toApiMinute(v.end_time),
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{t("title")}</h1>
          <p className="text-sm text-[#6B7280] mt-1">{t("subtitle")}</p>
        </div>
        <Link
          to={offersPath}
          aria-label={i18next.t("store.back")}
          className="size-10 rounded-full bg-white text-[#1F2A37] flex items-center justify-center shadow-sm hover:bg-[#E8F3F1] transition-colors"
        >
          <X size={20} />
        </Link>
      </div>

      <div className="mb-5">
        <SegmentedTabs
          value={weekly ? "weekly" : "once"}
          onChange={(v) => setWeekly(v === "weekly")}
          tabs={[
            { value: "once", label: i18next.t("store.schedule.type_once") },
            { value: "weekly", label: i18next.t("store.schedule.type_weekly") },
          ]}
        />
      </div>

      <OfferForm
        withCategory
        weekly={weekly}
        submitLabel={t("submit")}
        isPending={isPending}
        onSubmit={onSubmit}
      />
    </div>
  );
};

export default AddOffer;
