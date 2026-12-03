import { useSearchParams } from "react-router-dom";
import i18next from "i18next";
import {
  EmptyState,
  ErrorState,
  LoadingGrid,
  PageHeader,
  SegmentedTabs,
} from "@/component/store/ui";
import Pagination from "@/component/store/Pagination";
import OrderCard from "@/features/Store/component/orderCard";
import { useOrders } from "@/features/Store/hook/useStore";

const TABS = ["pending", "done"];

// "طلباتي" — store orders with pending / accepted tabs, 10 per page
const Orders = () => {
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "pending";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } =
    useOrders(tab, page);
  const orders = data?.orders || [];
  const meta = data?.meta;

  const goToPage = (p) => {
    setParams({ tab, page: String(p) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHeader
        title={i18next.t("store.orders.title")}
        subtitle={
          meta?.total
            ? i18next.t("store.orders.subtitle_count", { count: meta.total })
            : i18next.t("store.orders.subtitle")
        }
      />

      <SegmentedTabs
        value={tab}
        // switching tab goes back to page 1
        onChange={(v) => setParams({ tab: v }, { replace: true })}
        tabs={[
          { value: "pending", label: i18next.t("store.orders.tab_pending") },
          { value: "done", label: i18next.t("store.orders.tab_done") },
        ]}
      />

      <div className="mt-6">
        {isLoading ? (
          <LoadingGrid />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : orders.length === 0 ? (
          <EmptyState title={i18next.t(`store.orders.empty_${tab}`)} />
        ) : (
          <>
            <div
              className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              {orders.map((order, i) => (
                <OrderCard key={order.id ?? i} order={order} />
              ))}
            </div>

            <Pagination
              page={meta?.page || page}
              lastPage={meta?.lastPage}
              total={meta?.total}
              disabled={isFetching}
              onChange={goToPage}
            />
          </>
        )}
      </div>
    </>
  );
};

export default Orders;
