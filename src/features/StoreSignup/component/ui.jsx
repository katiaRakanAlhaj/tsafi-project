import i18next from "i18next";
import BackButton from "@/component/ux/backButton";

// Label + control + error message
export const Field = ({ id, label, optional, error, children, className = "" }) => (
  <div className={className}>
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-[#374151] mb-2">
        {label}
        {optional ? (
          <span className="font-normal text-[#9CA3AF]"> ({i18next.t("storeSignup.optional")})</span>
        ) : (
          <span className="text-[#d22e2e]"> *</span>
        )}
      </label>
    )}
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

// Back arrow + title + "Step X of 4" progress (like the app)
export const StepHeader = ({ title, subtitle, step, total = 4, onBack }) => (
  <div className="mb-6">
    {onBack && <BackButton onClick={onBack} />}
    {title && <h1 className="mt-5 text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{title}</h1>}
    {subtitle && <p className="text-sm md:text-base text-[#157368] mt-1">{subtitle}</p>}
    {step && (
      <div className="mt-5">
        <div className="flex gap-2" dir="ltr">
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i < step ? "bg-primary" : "bg-[#D9E5E3]"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-[#6B7280] text-center">
          {i18next.t("storeSignup.step_of", { step, total })}
        </p>
      </div>
    )}
  </div>
);
