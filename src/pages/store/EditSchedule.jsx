import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { X } from "lucide-react";
import { getErrorMessage } from "@/api/unwrap";
import { ErrorState } from "@/component/store/ui";
import OfferForm from "@/features/Store/component/offerForm";
import { useSchedule, useUpdateSchedule } from "@/features/Store/hook/useStore";
import { toApiSchedule, toFormDays } from "@/features/Store/schedule";

const t = (key) => i18next.t(`store.schedule.${key}`);

// "تعديل الجدول الأسبوعي" — POST /v3/schedules/{id}
// :id is schedule.id (from GET /v3/schedules).
const EditSchedule = () => {
  const navigate = useNavigate();
  const { lang, id } = useParams();
  const [params] = useSearchParams();
  const page = Number(params.get("page")) || 1; // back to the page the store came from
  const listPath = `/${lang || "ar"}/Store/Offers?tab=weekly&page=${page}`;

  const { data: schedule, isLoading, isError, refetch } = useSchedule(id);

  const { mutate, isPending } = useUpdateSchedule({
    onSuccess: (res) => {
      toast.success(res?.message || t("saved"));
      navigate(listPath);
    },
    onError: (error) => toast.error(getErrorMessage(error, t("failed"))),
  });

  const onSubmit = (v) =>
    mutate({
      id: schedule.id,
      price_before: v.price_before,
      price_after: v.price_after,
      notes: v.notes || "",
      schedule: toApiSchedule(v.days),
    });

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{t("edit_title")}</h1>
          <p className="text-sm text-[#6B7280] mt-1" dir="auto">
            {schedule ? schedule.name || schedule.description : ""}
          </p>
        </div>
        <Link
          to={listPath}
          aria-label={i18next.t("store.back")}
          className="shrink-0 size-10 rounded-full bg-white text-[#1F2A37] flex items-center justify-center shadow-sm hover:bg-[#E8F3F1] transition-colors"
        >
          <X size={20} />
        </Link>
      </div>

      {isLoading ? (
        <div className="h-[30rem] bg-white rounded-3xl animate-pulse" />
      ) : !schedule ? (
        <ErrorState message={isError ? undefined : t("not_found")} onRetry={isError ? refetch : undefined} />
      ) : (
        <>
          <p className="mb-5 rounded-2xl bg-[#E4EEED] text-[#4B5563] text-sm leading-relaxed px-4 py-3.5">
            {t("edit_hint")}
          </p>
          <OfferForm
            key={schedule.id}
            weekly
            withDescription={false}
            defaultValues={{
              price_before: schedule.priceBefore ? String(schedule.priceBefore) : "",
              price_after: schedule.priceAfter !== null ? String(schedule.priceAfter) : "",
              notes: schedule.notes,
              days: toFormDays(schedule.days),
            }}
            submitLabel={t("save")}
            isPending={isPending}
            onSubmit={onSubmit}
          />
        </>
      )}
    </div>
  );
};

export default EditSchedule;
