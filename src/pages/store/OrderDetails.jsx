import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import i18next from "i18next";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LayoutGrid,
  MapPin,
  Phone,
  PhoneCall,
  Ticket,
} from "lucide-react";
import { CopyButton, ErrorState, StatusPill } from "@/component/store/ui";
import OrderImage from "@/features/Store/component/orderImage";
import AcceptOrderDialog from "@/features/Store/component/acceptOrderDialog";
import { useOrder } from "@/features/Store/hook/useStore";
import { formatDateTime, formatPrice, formatTime } from "@/utils/format";
import { getInitials } from "@/utils/auth";

const t = (key, opts) => i18next.t(`store.details.${key}`, opts);

const Card = ({ children, className = "" }) => (
  <section
    className={`bg-white rounded-3xl p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${className}`}
  >
    {children}
  </section>
);

const SectionTitle = ({ icon: Icon, children }) => (
  <h2 className="flex items-center gap-2 text-[1.05rem] font-bold text-[#1F2A37] mb-4">
    {Icon && <Icon size={18} className="text-primary" />}
    {children}
  </h2>
);

const InfoRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-4 bg-[#F8F8F7] rounded-2xl px-4 py-3.5">
    <Icon size={20} className="shrink-0 text-primary" />
    <div className="min-w-0">
      <p className="text-xs text-[#6B7280]">{label}</p>
      <div className="text-[0.95rem] font-semibold text-[#1F2A37] mt-0.5">{children}</div>
    </div>
  </div>
);

// "التفاصيل" — one store order
const OrderDetails = () => {
  const { lang, id } = useParams();
  const prefix = `/${lang || "ar"}`;
  const [acceptOpen, setAcceptOpen] = useState(false);
  const { data: order, isLoading, isError, refetch } = useOrder(id);

  const back = (
    <Link
      to={`${prefix}/Store/Orders`}
      aria-label={i18next.t("store.back")}
      className="size-10 rounded-full bg-white text-[#1F2A37] flex items-center justify-center shadow-sm hover:bg-[#E8F3F1] transition-colors"
    >
      <ArrowLeft size={20} className="rtl:rotate-180" />
    </Link>
  );

  if (isLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 h-[32rem] bg-white rounded-3xl animate-pulse" />
        <div className="h-80 bg-white rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <>
        <div className="mb-6">{back}</div>
        <ErrorState onRetry={refetch} />
      </>
    );
  }

  const isPending = order.status === "pending";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          {back}
          <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{t("title")}</h1>
        </div>
        {isPending && (
          <button
            type="button"
            onClick={() => setAcceptOpen(true)}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-primary text-white font-bold hover:brightness-110 transition cursor-pointer"
          >
            <CheckCircle2 size={18} />
            {t("accept")}
          </button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3 items-start">
        {/* Main column */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <Card className="!p-0 overflow-hidden">
            <div className="relative h-56 md:h-64 bg-[#FAFAF9] flex items-center justify-center">
              <OrderImage src={order.image} className="h-full w-full" iconSize={64} />
              <span className="absolute top-4 start-4">
                <StatusPill status={order.status} />
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 p-5 md:p-6">
              <div className="flex items-center gap-3 bg-[#F8F8F7] rounded-2xl px-4 py-3.5 min-w-0">
                <Ticket size={20} className="shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#6B7280]">{t("order_number")}</p>
                  <p dir="ltr" className="font-bold text-[#1F2A37] break-all text-start">
                    #{order.code}
                  </p>
                </div>
                <CopyButton text={order.code} />
              </div>
              <InfoRow icon={Clock} label={t("order_time")}>
                <span title={formatDateTime(order.createdAt)}>{formatTime(order.createdAt)}</span>
              </InfoRow>
            </div>
          </Card>

          <Card>
            <SectionTitle icon={LayoutGrid}>{t("items")}</SectionTitle>
            <ul className="flex flex-col gap-3">
              {order.items.map((item, i) => (
                <li
                  key={item.id ?? i}
                  className="flex items-center justify-between gap-4 bg-[#F8F8F7] rounded-2xl px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1F2A37] truncate" dir="auto">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1">
                      {t("quantity", { count: item.quantity })}
                    </p>
                  </div>
                  <p className="shrink-0 font-bold text-[#1F2A37]">{formatPrice(item.total)}</p>
                </li>
              ))}
            </ul>
            {order.notes && (
              <p className="mt-4 text-sm text-[#374151] bg-[#FEF9C3]/60 rounded-2xl px-4 py-3">
                <span className="font-semibold">{t("notes")}: </span>
                {order.notes}
              </p>
            )}
          </Card>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-5">
          <Card>
            <SectionTitle>{t("customer")}</SectionTitle>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="size-12 rounded-full bg-primary text-white font-bold flex items-center justify-center">
                  {getInitials(order.customerName) || "?"}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#1F2A37] truncate" dir="auto">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-[#6B7280]">{t("customer_role")}</p>
                </div>
              </div>
              {order.customerPhone && (
                <a
                  href={`tel:+${String(order.customerPhone).replace(/^\+/, "")}`}
                  aria-label={t("call")}
                  className="size-11 rounded-2xl bg-[#E8F3F1] text-primary flex items-center justify-center hover:bg-[#d6ebe7] transition-colors"
                >
                  <PhoneCall size={19} />
                </a>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <InfoRow icon={MapPin} label={t("address")}>
                {order.address || t("pickup")}
              </InfoRow>
              {order.customerPhone && (
                <InfoRow icon={Phone} label={t("phone")}>
                  <span dir="ltr">{order.customerPhone}</span>
                </InfoRow>
              )}
            </div>
          </Card>

          <Card>
            <SectionTitle>{t("payment")}</SectionTitle>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#6B7280]">{t("subtotal")}</dt>
                <dd className="font-semibold text-[#1F2A37]">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.packagingFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6B7280]">{t("packaging_fee")}</dt>
                  <dd className="font-semibold text-[#1F2A37]">{formatPrice(order.packagingFee)}</dd>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6B7280]">{t("discount")}</dt>
                  <dd className="font-semibold text-[#047857]">-{formatPrice(order.discount)}</dd>
                </div>
              )}
              {order.paymentMethod && (
                <div className="flex justify-between">
                  <dt className="text-[#6B7280]">{t("payment_method")}</dt>
                  <dd className="font-semibold text-[#1F2A37] capitalize">{order.paymentMethod}</dd>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-dashed border-black/10 pt-4 mt-1">
                <dt className="font-bold text-[#1F2A37] text-base">{t("total")}</dt>
                <dd className="font-bold text-[#E8930C] text-lg">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      <AcceptOrderDialog
        orderId={order.id}
        orderCode={order.code}
        open={acceptOpen}
        onClose={() => {
          setAcceptOpen(false);
        }}
      />
    </>
  );
};

export default OrderDetails;
