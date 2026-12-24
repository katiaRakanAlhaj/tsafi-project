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
import Pagination from "@/component/store/Pagination";
import OfferCard from "@/features/Store/component/offerCard";
import ScheduleCard from "@/features/Store/component/scheduleCard";
import { useMyOffers, useSchedules } from "@/features/Store/hook/useStore";

const TABS = ["active", "expired", "weekly"];

// "عروضي" — active / not active offers, and the weekly schedules
const Offers = () => {
  const { lang } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "active";
  const isWeekly = tab === "weekly";
  const page = isWeekly ? Math.max(1, Number(params.get("page")) || 1) : 1; // weekly tab only
  const offersQuery = useMyOffers();
  const schedulesQuery = useSchedules(page);
  const { data: allOffers = [], isLoading } = offersQuery;
  const schedules = schedulesQuery.data?.schedules;
  const meta = schedulesQuery.data?.meta;
  const current = isWeekly ? schedulesQuery : offersQuery; // the query of the open tab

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
          {
            value: "weekly",
            label: `${i18next.t("store.schedule.tab")}${meta ? ` (${meta.total})` : ""}`,
          },
        ]}
      />

      <div className="mt-6">
        {current.isLoading ? (
          <LoadingGrid count={4} className="h-36" />
        ) : current.isError ? (
          <ErrorState onRetry={current.refetch} />
        ) : (isWeekly ? schedules || [] : offers).length === 0 ? (
          <EmptyState
            title={i18next.t(isWeekly ? "store.schedule.empty" : `store.offers.empty_${tab}`)}
            action={tab === "expired" ? null : addButton}
          />
        ) : isWeekly ? (
          <>
            <div
              className={`grid gap-5 md:grid-cols-2 transition-opacity ${
                schedulesQuery.isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              {schedules.map((s) => (
                <ScheduleCard key={s.id} schedule={s} page={page} />
              ))}
            </div>
            <Pagination
              page={meta.page}
              lastPage={meta.lastPage}
              total={meta.total}
              summaryKey="store.schedule.page_summary"
              disabled={schedulesQuery.isFetching}
              onChange={(p) => {
                setParams({ tab, page: String(p) });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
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
