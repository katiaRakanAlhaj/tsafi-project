import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { imageUrl } from "../imageUrl";

// "How Surprise Bags work": one step at a time, with arrows and dots
const BusinessSteps = ({ section }) => {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const steps = section?.items ?? [];

  if (!steps.length) return null;

  const image = imageUrl((steps[active] ?? steps[0]).image);
  const hasImages = steps.some((s) => imageUrl(s.image)); // keeps the layout steady between steps
  const arrowClass =
    "size-12 rounded-full flex items-center justify-center text-[#3FB877] hover:bg-[#67D695]/20 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default";

  return (
    <section
      className={`container7 mx-auto grid ${hasImages ? "md:grid-cols-2" : ""} items-center gap-8 lg:gap-16 pb-14 lg:pb-24`}
    >
      <div>
        <h2 className="font-bold text-lg lg:text-[1.4rem] uppercase text-[#FF914D]">{section.title}</h2>
        {section.description && (
          <p className="mt-3 text-base md:text-lg leading-relaxed md:leading-[2rem] text-[#1F5852]">{section.description}</p>
        )}
        {/* All steps share one grid cell, so the height never jumps between steps */}
        <div className="grid mt-4" aria-live="polite">
          {steps.map((s, i) => (
            <div
              key={i}
              className={`[grid-area:1/1] transition-opacity duration-300 ${i === active ? "" : "opacity-0 invisible"}`}
            >
              <h3 className="font-bold text-xl md:text-[1.7rem] lg:text-[2.3rem] leading-snug text-primary">{s.title}</h3>
              <p className="mt-4 text-base md:text-lg lg:text-xl leading-relaxed md:leading-[2rem] text-[#1F5852] max-w-md">{s.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-4 -ms-3">
          <button
            type="button"
            onClick={() => setActive(active - 1)}
            disabled={active === 0}
            aria-label={t("business.prev_step")}
            className={arrowClass}
          >
            <ArrowLeft size={32} strokeWidth={2.5} className="rtl:rotate-180" />
          </button>
          <div className="flex gap-1">
            {steps.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={s.title}
                aria-current={i === active ? "step" : undefined}
                className="p-1.5 cursor-pointer"
              >
                <span
                  className={`block size-3 rounded-full transition-colors ${i === active ? "bg-[#67D695]" : "bg-[#0A4746]"}`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActive(active + 1)}
            disabled={active === steps.length - 1}
            aria-label={t("business.next_step")}
            className={arrowClass}
          >
            <ArrowRight size={32} strokeWidth={2.5} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      {image && (
        <img src={image} alt="" className="w-full h-[18rem] md:h-[24rem] lg:h-[30rem] object-cover" />
      )}
    </section>
  );
};

export default BusinessSteps;
