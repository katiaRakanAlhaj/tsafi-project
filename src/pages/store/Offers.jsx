import { Link, useParams, useSearchParams } from "react-router-dom";
import i18next from "i18next";
import { Plus } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingGrid,
  PageHeader,
  SegmentedTabs,
} from "@/component/store/ui";
import OfferCard from "@/features/Store/component/offerCard";
import { useMyOffers } from "@/features/Store/hook/useStore";

const TABS = ["active", "expired"];

// "عروضي" — active / ended offers
const Offers = () => {
  const { lang } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "active";
  const { data: allOffers = [], isLoading, isError, refetch } = useMyOffers();

  // is_active: true -> النشطة, false -> المنتهية. Newest first.
  const offers = allOffers
    .filter((o) => (tab === "active" ? o.isActive : !o.isActive))
    .sort((a, b) => String(b.startTime || "").localeCompare(String(a.startTime || "")));
  const activeCount = allOffers.filter((o) => o.isActive).length;
  const endedCount = allOffers.length - activeCount;

  const addButton = (
    <Link
      to={`/${lang || "ar"}/Store/Offers/New`}
      className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-primary text-white font-bold hover:brightness-110 transition"
    >
      <Plus size={18} strokeWidth={2.5} />
      {i18next.t("store.nav.add_offer")}
    </Link>
  );

  return (
    <>
      <PageHeader
        title={i18next.t("store.offers.title")}
        subtitle={i18next.t("store.offers.subtitle")}
        action={addButton}
      />

      <SegmentedTabs
        value={tab}
        onChange={(v) => setParams({ tab: v }, { replace: true })}
        tabs={[
          {
            value: "active",
            label: `${i18next.t("store.offers.tab_active")}${isLoading ? "" : ` (${activeCount})`}`,
          },
          {
            value: "expired",
            label: `${i18next.t("store.offers.tab_expired")}${isLoading ? "" : ` (${endedCount})`}`,
          },
        ]}
      />

      <div className="mt-6">
        {isLoading ? (
          <LoadingGrid count={4} className="h-36" />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : offers.length === 0 ? (
          <EmptyState
            title={i18next.t(`store.offers.empty_${tab}`)}
            action={tab === "active" ? addButton : null}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {offers.map((offer, i) => (
              <OfferCard key={offer.id ?? i} offer={offer} ended={tab === "expired"} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Offers;
