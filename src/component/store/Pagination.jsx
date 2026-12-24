import { ChevronLeft, ChevronRight } from "lucide-react";
import i18next from "i18next";

// [1, "…", 4, 5, 6, "…", 15] — always first, last, and current ±1
const pageList = (page, last) => {
  const pages = new Set([1, last, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
};

// Numbered pagination using the API's meta (current_page / last_page)
const Pagination = ({
  page,
  lastPage,
  total,
  onChange,
  disabled,
  summaryKey = "store.pagination.summary", // "Page 1 of 3 · 25 orders"
}) => {
  if (!lastPage || lastPage <= 1) return null;

  const btn =
    "min-w-10 h-10 px-3 rounded-xl text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <nav
      aria-label={i18next.t("store.pagination.label")}
      className="mt-8 flex flex-col items-center gap-3"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label={i18next.t("store.pagination.prev")}
          className={`${btn} bg-white text-[#374151] hover:bg-[#E8F3F1]`}
        >
          <ChevronLeft size={18} className="rtl:rotate-180" />
        </button>

        {pageList(page, lastPage).map((p) =>
          typeof p === "string" ? (
            <span key={p} className="px-1 text-[#9CA3AF]">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              disabled={disabled}
              aria-current={p === page ? "page" : undefined}
              className={`${btn} ${
                p === page
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white text-[#374151] hover:bg-[#E8F3F1]"
              }`}
            >
              {p}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={disabled || page >= lastPage}
          aria-label={i18next.t("store.pagination.next")}
          className={`${btn} bg-white text-[#374151] hover:bg-[#E8F3F1]`}
        >
          <ChevronRight size={18} className="rtl:rotate-180" />
        </button>
      </div>

      {total > 0 && (
        <p className="text-xs text-[#6B7280]">
          {i18next.t(summaryKey, { page, last: lastPage, total })}
        </p>
      )}
    </nav>
  );
};

export default Pagination;
