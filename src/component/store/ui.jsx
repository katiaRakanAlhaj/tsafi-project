import { useState } from "react";
import { Check, Copy, PackageOpen, RotateCw } from "lucide-react";
import i18next from "i18next";

// Pill tabs like the app's "قيد الانتظار / المقبولة"
export const SegmentedTabs = ({ tabs, value, onChange }) => (
  <div
    role="tablist"
    className="bg-white rounded-2xl p-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] grid w-full max-w-lg"
    style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
  >
    {tabs.map((tab) => {
      const active = tab.value === value;
      return (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.value)}
          className={`h-11 rounded-xl px-1 ${
            tabs.length > 2 ? "text-xs sm:text-sm" : "text-sm"
          } md:text-[0.95rem] font-semibold transition-colors cursor-pointer ${
            active ? "bg-primary text-white shadow-sm" : "text-[#6B7280] hover:text-primary"
          }`}
        >
          {tab.label}
        </button>
      );
    })}
  </div>
);

// Copy-to-clipboard icon button
export const CopyButton = ({ text, className = "" }) => {
  const [copied, setCopied] = useState(false);
  const copy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={i18next.t("store.copy")}
      title={i18next.t("store.copy")}
      className={`shrink-0 size-8 rounded-lg bg-[#E8F3F1] text-primary flex items-center justify-center hover:bg-[#d6ebe7] transition-colors cursor-pointer ${className}`}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
};

const STATUS_STYLES = {
  pending: { dot: "bg-[#F59E0B]", pill: "bg-[#FEF3C7] text-[#B45309]" },
  done: { dot: "bg-[#10B981]", pill: "bg-[#D1FAE5] text-[#047857]" },
  cancelled: { dot: "bg-[#EF4444]", pill: "bg-[#FEE2E2] text-[#B91C1C]" },
  canceled: { dot: "bg-[#EF4444]", pill: "bg-[#FEE2E2] text-[#B91C1C]" },
};

const statusLabel = (status) =>
  i18next.exists(`store.status.${status}`) ? i18next.t(`store.status.${status}`) : status;

export const StatusDot = ({ status }) => (
  <span className="inline-flex items-center gap-1.5 text-sm text-[#6B7280]">
    <span className={`size-2 rounded-full ${STATUS_STYLES[status]?.dot || "bg-[#9CA3AF]"}`} />
    {statusLabel(status)}
  </span>
);

export const StatusPill = ({ status }) => (
  <span
    className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide ${
      STATUS_STYLES[status]?.pill || "bg-[#F3F4F6] text-[#4B5563]"
    }`}
  >
    {statusLabel(status)}
  </span>
);

export const LoadingGrid = ({ count = 6, className = "h-72" }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`bg-white rounded-3xl animate-pulse ${className}`} />
    ))}
  </div>
);

export const EmptyState = ({ title, action }) => (
  <div className="bg-white rounded-3xl py-16 px-6 flex flex-col items-center text-center">
    <span className="size-16 rounded-full bg-[#E8F3F1] text-primary flex items-center justify-center">
      <PackageOpen size={30} />
    </span>
    <p className="mt-4 text-[#374151] font-semibold">{title}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="bg-white rounded-3xl py-14 px-6 flex flex-col items-center text-center">
    <p className="text-[#374151] font-semibold">{message || i18next.t("store.load_error")}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 h-11 px-6 rounded-full border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-colors cursor-pointer"
      >
        <RotateCw size={16} />
        {i18next.t("errorMessage.errorRetryButton")}
      </button>
    )}
  </div>
);

export const PageHeader = ({ title, subtitle, action, back }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
    <div className="flex items-center gap-3">
      {back}
      <div>
        <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{title}</h1>
        {subtitle && <p className="text-sm text-[#6B7280] mt-1">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);
