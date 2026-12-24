import i18next from "i18next";
import { dayLabel } from "../schedule";

const t = (key) => i18next.t(`store.schedule.${key}`);

const inputClass = (hasError) =>
  `w-full h-11 bg-[#F8F8F7] rounded-xl px-3 text-[#1F2A37] placeholder-[#B6B6B6] border transition-colors focus:outline-0 focus:border-primary ${
    hasError ? "border-red-400" : "border-transparent"
  }`;

// Seven rows: switch a day on, then set its quantity and pickup hours.
// value = [{ day, enabled, quantity, from, to }]
const WeekDaysField = ({ value, onChange, errors }) => {
  const update = (index, patch) =>
    onChange(value.map((d, i) => (i === index ? { ...d, ...patch } : d)));

  return (
    <div className="flex flex-col gap-3">
      {value.map((row, i) => {
        const err = errors?.[i];
        const label = dayLabel(row.day);
        const cell = (name, props) => (
          <div>
            <label htmlFor={`${row.day}-${name}`} className="block text-xs text-[#6B7280] mb-1">
              {t(name)}
            </label>
            <input
              id={`${row.day}-${name}`}
              value={row[name]}
              onChange={(e) => update(i, { [name]: e.target.value })}
              className={inputClass(!!err?.[name])}
              {...props}
            />
            {err?.[name] && <p className="text-red-500 text-xs mt-1">{err[name].message}</p>}
          </div>
        );

        return (
          <div
            key={row.day}
            className={`rounded-2xl bg-white p-4 border transition-colors ${
              row.enabled ? "border-primary/40" : "border-transparent"
            }`}
          >
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={row.enabled}
                onChange={() => update(i, { enabled: !row.enabled })}
                className="size-5 accent-primary cursor-pointer"
              />
              <span className="font-semibold text-[#1F2A37]">{label}</span>
              {!row.enabled && <span className="ms-auto text-xs text-[#9CA3AF]">{t("no_offer")}</span>}
            </label>
            {row.enabled && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                <div className="col-span-2 sm:col-span-1">
                  {cell("quantity", { type: "number", inputMode: "numeric", min: 1, step: 1, placeholder: "5" })}
                </div>
                {cell("from", { type: "time" })}
                {cell("to", { type: "time" })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default WeekDaysField;
