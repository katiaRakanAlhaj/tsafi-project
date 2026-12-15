import i18next from "i18next";
import { Bell, Clock } from "lucide-react";
import PrimaryButton from "@/component/ux/primaryButton";

const t = (key) => i18next.t(`storeSignup.pending.${key}`);

// "طلبك قيد المراجعة" — shown after POST /v2/restaurant/register succeeds (201).
// The store can log in only after the admin approves it.
const PendingReview = ({ onDone }) => (
  <div className="flex flex-col items-center text-center py-6">
    <span className="size-32 rounded-[2.5rem] bg-[#E4EEED] flex items-center justify-center">
      <Clock size={56} strokeWidth={2.2} className="text-primary" />
    </span>
    <h1 className="mt-8 text-2xl md:text-[1.9rem] font-bold text-[#1F2A37]">{t("title")}</h1>
    <p className="mt-3 text-[#6B7280] leading-relaxed max-w-sm">{t("subtitle")}</p>

    <p className="mt-7 w-full flex items-center justify-center gap-2 rounded-2xl bg-white border border-black/5 px-5 py-4 text-[#374151]">
      <Bell size={18} className="text-primary" />
      {t("notify")}
    </p>

    <PrimaryButton type="button" onClick={onDone} className="w-full mt-10 !h-14 !rounded-2xl">
      {t("ok")}
    </PrimaryButton>
  </div>
);

export default PendingReview;
