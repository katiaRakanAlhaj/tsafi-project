import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import i18next from "i18next";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js";
import { inputClasses } from "./formField";

// Country list and dial codes come from libphonenumber-js — nothing typed by hand.
const COUNTRY_KEY = "phone_country"; // last country used, so it's preselected next time

const readSavedCountry = () => {
  try {
    const c = localStorage.getItem(COUNTRY_KEY);
    return c && getCountries().includes(c) ? c : null;
  } catch {
    return null;
  }
};
const saveCountry = (c) => {
  try {
    localStorage.setItem(COUNTRY_KEY, c);
  } catch {
    /* ignore */
  }
};

// Flag image by ISO code (Windows doesn't draw emoji flags)
const Flag = ({ iso, className = "w-6 h-4" }) => (
  <img
    src={`https://flagcdn.com/w40/${iso.toLowerCase()}.png`}
    alt=""
    loading="lazy"
    className={`${className} object-cover rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0`}
    onError={(e) => {
      e.currentTarget.style.visibility = "hidden";
    }}
  />
);

// Full digits (e.g. "963964576502") -> { country: "SY", national: "964576502" }
const split = (digits) => {
  const p = digits ? parsePhoneNumberFromString(`+${digits}`) : null;
  return p?.country ? { country: p.country, national: p.nationalNumber } : null;
};

/**
 * Phone number with a country-code dropdown.
 * value / onChange use the full number in digits, as the API expects: "963964576502".
 * Works with react-hook-form's <Controller>.
 */
const PhoneField = ({ id, value = "", onChange, onBlur, hasError, name, autoComplete = "tel" }) => {
  const [country, setCountry] = useState(
    () => split(value)?.country || readSavedCountry() || "SY",
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef(null);
  const searchRef = useRef(null);

  const dial = getCountryCallingCode(country);
  const national = value.startsWith(dial) ? value.slice(dial.length) : "";

  const countries = useMemo(() => {
    const lang = i18next.language?.startsWith("ar") ? "ar" : "en";
    let names;
    try {
      names = new Intl.DisplayNames([lang], { type: "region" });
    } catch {
      names = null;
    }
    return getCountries()
      .map((iso) => ({ iso, dial: getCountryCallingCode(iso), name: names?.of(iso) || iso }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.dial.startsWith(q) || c.iso.toLowerCase() === q,
    );
  }, [countries, query]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const onDown = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const chooseCountry = (iso) => {
    setCountry(iso);
    saveCountry(iso);
    setOpen(false);
    setQuery("");
    onChange(`${getCountryCallingCode(iso)}${national}`);
  };

  const handleInput = (e) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, "");

    // Pasted / autofilled international number (e.g. "+963964576502") -> pick its country
    if (raw.trim().startsWith("+") || raw.trim().startsWith("00")) {
      const parsed = split(digits.replace(/^00/, ""));
      if (parsed) {
        setCountry(parsed.country);
        saveCountry(parsed.country);
        onChange(`${getCountryCallingCode(parsed.country)}${parsed.national}`);
        return;
      }
    }
    // Local number: drop the leading 0 (0964… -> 964…)
    const local = digits.replace(/^0+/, "");
    onChange(local ? `${dial}${local}` : "");
  };

  return (
    <div ref={boxRef} dir="ltr" className="relative">
      <div className={`flex items-stretch bg-white rounded-md ${hasError ? "ring-1 ring-red-500" : ""}`}>
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={i18next.t("login.country_code")}
          className="shrink-0 flex items-center gap-2 ps-3 pe-2 border-e border-black/10 text-[#374151] text-sm font-semibold cursor-pointer hover:bg-black/[0.02] rounded-s-md"
        >
          <Flag iso={country} />
          <span>+{dial}</span>
          <ChevronDown size={15} className={`text-[#9CA3AF] transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          placeholder="9xx xxx xxx"
          value={national}
          onChange={handleInput}
          onBlur={onBlur}
          className={`${inputClasses} !rounded-s-none flex-1 min-w-0 !ring-0`}
        />
      </div>

      {open && (
        <div
          className="absolute z-50 mt-2 w-full sm:w-80 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-black/5 overflow-hidden"
          dir={i18next.language?.startsWith("ar") ? "rtl" : "ltr"}
        >
          <div className="p-2 border-b border-black/5">
            <div className="relative">
              <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={i18next.t("login.search_country")}
                className="w-full h-10 ps-9 pe-3 rounded-xl bg-[#F4F5F4] text-sm focus:outline-0 focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtered.map((c) => (
              <li key={c.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.iso === country}
                  onClick={() => chooseCountry(c.iso)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm text-start cursor-pointer hover:bg-[#F4F5F4] ${
                    c.iso === country ? "bg-[#E8F3F1] font-semibold text-primary" : "text-[#374151]"
                  }`}
                >
                  <Flag iso={c.iso} />
                  <span className="flex-1 truncate">{c.name}</span>
                  <span dir="ltr" className="text-[#6B7280]">+{c.dial}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-4 text-sm text-center text-[#9CA3AF]">
                {i18next.t("login.no_country")}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PhoneField;
