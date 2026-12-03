import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { X } from "lucide-react";
import placeholder from "@/assets/images/surprisebag.png";
import { getErrorMessage } from "@/api/unwrap";
import { ErrorState } from "@/component/store/ui";
import OfferForm from "@/features/Store/component/offerForm";
import { useMyOffers, useRepostOffer } from "@/features/Store/hook/useStore";
import { formatDateTime, formatPrice, toApiDateTime } from "@/utils/format";

const t = (key) => i18next.t(`store.repost.${key}`);

// "تجديد وإعادة نشر العرض" — POST /meals/repost-offer
// :id is the offer's instance_id (from "عروضي").
const RepostOffer = () => {
  const navigate = useNavigate();
  const { lang, id } = useParams();
  const offersPath = `/${lang || "ar"}/Store/Offers`;

  const { data: offers = [], isLoading, isError, refetch } = useMyOffers();
  const offer = offers.find((o) => String(o.id) === String(id));

  const { mutate, isPending } = useRepostOffer({
    onSuccess: (res) => {
      toast.success(res?.message || t("success"));
      navigate(offersPath);
    },
    onError: (error) => toast.error(getErrorMessage(error, t("failed"))),
  });

  const onSubmit = (v) =>
    mutate({
      meal_id: offer.mealId,
      description: v.description,
      quantity: v.quantity,
      price_before: v.price_before,
      price_after: v.price_after,
      notes: v.notes || "",
      start_time: toApiDateTime(v.start_time),
      end_time: toApiDateTime(v.end_time),
    });

  const header = (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{t("title")}</h1>
        <p className="text-sm text-[#6B7280] mt-1">{t("subtitle")}</p>
      </div>
      <Link
        to={`${offersPath}?tab=expired`}
        aria-label={i18next.t("store.back")}
        className="size-10 rounded-full bg-white text-[#1F2A37] flex items-center justify-center shadow-sm hover:bg-[#E8F3F1] transition-colors"
      >
        <X size={20} />
      </Link>
    </div>
  );

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        {header}
        <div className="h-28 bg-white rounded-3xl animate-pulse mb-5" />
        <div className="h-[30rem] bg-white rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (isError || !offer) {
    return (
      <div className="max-w-3xl mx-auto">
        {header}
        <ErrorState
          message={isError ? undefined : t("not_found")}
          onRetry={isError ? refetch : undefined}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {header}

      {/* The offer being reposted */}
      <div className="bg-white rounded-3xl p-4 mb-5 flex items-center gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <img
          src={offer.image || placeholder}
          alt=""
          onError={(e) => {
            e.currentTarget.src = placeholder;
          }}
          className="size-16 rounded-2xl object-cover bg-[#FAFAF9] shrink-0"
        />
        <div className="min-w-0">
          <p className="font-bold text-[#1F2A37] truncate" dir="auto">
            {offer.name}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">
            {offer.endTime
              ? `${t("ended_at")} ${formatDateTime(offer.endTime)}`
              : formatPrice(offer.priceAfter ?? offer.priceBefore)}
          </p>
        </div>
      </div>

      <OfferForm
        key={offer.id}
        defaultValues={{
          description: offer.description || "",
          price_before: offer.priceBefore ? String(offer.priceBefore) : "",
          price_after: offer.priceAfter !== null ? String(offer.priceAfter) : "",
        }}
        submitLabel={t("submit")}
        isPending={isPending}
        onSubmit={onSubmit}
      />
    </div>
  );
};

export default RepostOffer;
