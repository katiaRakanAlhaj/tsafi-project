import { Link, useParams } from "react-router-dom";
import { UserRound } from "lucide-react";
import { CopyButton, StatusDot } from "@/component/store/ui";
import OrderImage from "./orderImage";
import { formatPrice, formatTime } from "@/utils/format";

// One order in "طلباتي"
const OrderCard = ({ order }) => {
  const { lang } = useParams();

  return (
    <Link
      to={`/${lang || "ar"}/Store/Orders/${order.id}`}
      className="group bg-white rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_30px_rgba(12,103,102,0.12)] hover:-translate-y-0.5 transition-all"
    >
      <div className="relative h-44 bg-[#FAFAF9] flex items-center justify-center overflow-hidden">
        <OrderImage
          src={order.image}
          className="h-full w-full group-hover:scale-105 transition-transform duration-300"
        />
        {order.createdAt && (
          <span className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-white/90 text-xs font-semibold text-[#374151]">
            {formatTime(order.createdAt)}
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 min-w-0">
          <UserRound size={16} className="shrink-0 text-primary" />
          <p className="text-[0.95rem] font-semibold text-[#1F2A37] truncate" dir="auto">
            {order.customerName}
          </p>
        </div>

        <div className="mt-2 flex items-center gap-2 min-w-0">
          <p dir="ltr" className="text-sm text-[#6B7280] truncate">
            #{order.code}
          </p>
          <CopyButton text={order.code} className="size-7" />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <StatusDot status={order.status} />
          <p className="text-lg font-bold text-[#1F2A37]">{formatPrice(order.total)}</p>
        </div>
      </div>
    </Link>
  );
};

export default OrderCard;
