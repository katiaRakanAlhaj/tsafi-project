import { useState } from "react";
import { Check } from "lucide-react";
import i18next from "i18next";
import placeholder from "@/assets/images/surprisebag.png";
import { useCategories, useStoreCategories } from "../hook/useStore";

const t = (key) => i18next.t(`store.add.${key}`);

const CircleSkeleton = () => (
  <div className="flex gap-5">
    {[0, 1, 2].map((i) => (
      <div key={i} className="flex flex-col items-center gap-2">
        <div className="size-20 rounded-full bg-white animate-pulse" />
        <div className="h-3 w-14 rounded bg-white animate-pulse" />
      </div>
    ))}
  </div>
);

const RetryLink = ({ onClick }) => (
  <button type="button" onClick={onClick} className="text-sm text-[#d22e2e] underline cursor-pointer">
    {t("categories_error")}
  </button>
);

// Round images like the app's "اختر التصنيف"
const Circles = ({ items, value, onChange }) => (
  <div role="radiogroup" className="flex gap-4 md:gap-6 overflow-x-auto pb-2 -mx-1 px-1">
    {items.map((c) => {
      const active = Number(value) === Number(c.id);
      return (
        <button
          key={c.id}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(c.id)}
          className="shrink-0 w-20 flex flex-col items-center gap-2 cursor-pointer group"
        >
          <span
            className={`relative size-20 rounded-full bg-white overflow-hidden border-[3px] transition-all ${
              active
                ? "border-primary shadow-[0_6px_18px_rgba(12,103,102,0.25)]"
                : "border-white group-hover:border-primary/30"
            }`}
          >
            <img
              src={c.image || placeholder}
              alt=""
              onError={(e) => {
                e.currentTarget.src = placeholder;
              }}
              className="size-full object-cover"
            />
            {active && (
              <span className="absolute inset-0 bg-primary/35 flex items-center justify-center text-white">
                <Check size={26} strokeWidth={3} />
              </span>
            )}
          </span>
          <span
            className={`text-xs md:text-sm text-center leading-tight ${
              active ? "text-primary font-bold" : "text-[#374151]"
            }`}
            dir="auto"
          >
            {c.name}
          </span>
        </button>
      );
    })}
  </div>
);

// Subcategories of one main category
const SubCategories = ({ parentId, value, onChange }) => {
  const { data = [], isLoading, isError, refetch } = useCategories(parentId);
  if (isLoading) return <CircleSkeleton />;
  if (isError) return <RetryLink onClick={() => refetch()} />;
  if (data.length === 0) return <p className="text-sm text-[#6B7280]">{t("no_subcategories")}</p>;
  return <Circles items={data} value={value} onChange={onChange} />;
};

// Main categories — only shown when the store's category isn't known
const MainCategories = ({ value, onChange }) => {
  const { data = [], isLoading, isError, refetch } = useCategories();
  if (isLoading) return <CircleSkeleton />;
  if (isError) return <RetryLink onClick={() => refetch()} />;
  return <Circles items={data} value={value} onChange={onChange} />;
};

// `value` / `onChange` hold the SUBcategory id, which /v2/meals/add requires.
// The options come from the store's current category (see useStoreCategories);
// if it can't be found, the store chooses a main category first.
const CategoryPicker = ({ value, onChange, error }) => {
  const store = useStoreCategories();
  const [chosenParent, setChosenParent] = useState(null);

  return (
    <div className="flex flex-col gap-4">
      {store.isLoading ? (
        <CircleSkeleton />
      ) : store.items ? (
        store.items.length ? (
          <Circles items={store.items} value={value} onChange={onChange} />
        ) : (
          <p className="text-sm text-[#6B7280]">{t("no_subcategories")}</p>
        )
      ) : (
        <>
          <MainCategories
            value={chosenParent}
            onChange={(id) => {
              setChosenParent(id);
              onChange(""); // a subcategory from another parent is no longer valid
            }}
          />
          {chosenParent && (
            <div className="border-t border-black/5 pt-4">
              <SubCategories parentId={chosenParent} value={value} onChange={onChange} />
            </div>
          )}
        </>
      )}
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
};

export default CategoryPicker;
