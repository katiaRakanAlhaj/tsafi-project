import { Link, useParams } from "react-router-dom";
import i18next from "i18next";
import { CalendarClock, Package, RefreshCw } from "lucide-react";
import placeholder from "@/assets/images/surprisebag.png";
import { formatDateTime, formatPrice } from "@/utils/format";

// One offer in "عروضي". Ended offers open "تجديد وإعادة نشر العرض".
const OfferCard = ({ offer, ended }) => {
  const { lang } = useParams();
  const repostPath = `/${lang || "ar"}/Store/Offers/${offer.id}/Repost`;
  // price_after can be null -> show the normal price only
  const hasAfter = offer.priceAfter !== null && Number.isFinite(offer.priceAfter);
  const price = hasAfter ? offer.priceAfter : offer.priceBefore;
  const showOld = hasAfter && offer.priceBefore > offer.priceAfter;
  const discount =
    showOld && offer.priceBefore > 0
      ? Math.round((1 - offer.priceAfter / offer.priceBefore) * 100)
      : 0;

  const Wrapper = ended ? Link : "article";
  const wrapperProps = ended ? { to: repostPath, "aria-label": `${i18next.t("store.repost.button")}: ${offer.name}` } : {};

  return (
    <Wrapper
      {...wrapperProps}
      className="group bg-white rounded-3xl p-4 flex gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_30px_rgba(12,103,102,0.10)] transition-shadow"
    >
      <div className="relative shrink-0 size-28 rounded-2xl bg-[#FAFAF9] overflow-hidden flex items-center justify-center">
        <img
          src={offer.image || placeholder}
          alt=""
          onError={(e) => {
            e.currentTarget.src = placeholder;
          }}
          className={`size-full object-contain p-2 ${ended ? "grayscale" : ""}`}
        />
        {discount > 0 && (
          <span className="absolute top-2 start-2 px-2 py-0.5 rounded-md bg-[#E8930C] text-white text-[0.7rem] font-bold">
            -{discount}%
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 flex flex-col">
        <h3 className="font-bold text-[#1F2A37] text-[1.05rem] truncate" dir="auto">
          {offer.name || offer.description}
        </h3>
        {offer.description && offer.name && (
          <p className="text-sm text-[#6B7280] mt-1 line-clamp-2" dir="auto">
            {offer.description}
          </p>
        )}

        <div className="mt-auto pt-3 flex flex-wrap items-end justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary">{formatPrice(price)}</span>
            {showOld && (
              <span className="text-sm text-[#9CA3AF] line-through">
                {formatPrice(offer.priceBefore)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-[#6B7280]">
            {offer.quantity !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Package size={14} />
                {i18next.t("store.offers.left", { count: Number(offer.quantity) })}
              </span>
            )}
            {offer.endTime && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock size={14} />
                {formatDateTime(offer.endTime)}
              </span>
            )}
          </div>
        </div>

        {ended && (
          <span className="mt-3 self-start inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#E8F3F1] text-primary text-sm font-bold group-hover:bg-primary group-hover:text-white transition-colors">
            <RefreshCw size={15} />
            {i18next.t("store.repost.button")}
          </span>
        )}
      </div>
    </Wrapper>
  );
};

export default OfferCard;
