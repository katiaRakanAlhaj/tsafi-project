import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { CalendarClock, Pause, Pencil, Play } from "lucide-react";
import placeholder from "@/assets/images/surprisebag.png";
import { getErrorMessage } from "@/api/unwrap";
import { formatDateTime, formatPrice } from "@/utils/format";
import { useToggleSchedule } from "../hook/useStore";
import { dayLabel } from "../schedule";

const t = (key, opts) => i18next.t(`store.schedule.${key}`, opts);

// One weekly schedule in "عروضي ← أسبوعية": its days, next offer, edit and pause / resume
const ScheduleCard = ({ schedule, page }) => {
  const { lang } = useParams();
  const dialogRef = useRef(null);
  const { mutate: toggle, isPending } = useToggleSchedule({
    onSuccess: (res) => toast.success(res?.message || t("saved")),
    onError: (error) => toast.error(getErrorMessage(error, t("failed"))),
  });

  const showOld = schedule.priceAfter !== null && schedule.priceBefore > schedule.priceAfter;
  const button =
    "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait";

  return (
    <article className="bg-white rounded-3xl p-5 flex flex-col gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="flex gap-4">
        <img
          src={schedule.image || placeholder}
          alt=""
          onError={(e) => {
            e.currentTarget.src = placeholder;
          }}
          className={`shrink-0 size-20 rounded-2xl bg-[#FAFAF9] object-contain p-1.5 ${schedule.isActive ? "" : "grayscale"}`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-[#1F2A37] text-[1.05rem] truncate" dir="auto">
              {schedule.name || schedule.description}
            </h3>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold ${
                schedule.isActive ? "bg-[#D1FAE5] text-[#047857]" : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {t(schedule.isActive ? "running" : "paused")}
            </span>
          </div>
          {schedule.name && schedule.description && (
            <p className="text-sm text-[#6B7280] mt-0.5 line-clamp-1" dir="auto">{schedule.description}</p>
          )}
          <div className="flex flex-wrap items-baseline gap-x-2 mt-1.5">
            <span className="text-lg font-bold text-primary">
              {formatPrice(schedule.priceAfter ?? schedule.priceBefore)}
            </span>
            {showOld && (
              <span className="text-sm text-[#9CA3AF] line-through">{formatPrice(schedule.priceBefore)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FAFAF9] px-4 py-2">
        <ul>
          {schedule.days.filter((d) => d.quantity > 0).map((d) => (
            <li key={d.day} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-2 text-sm border-b border-black/5">
              <span className="font-semibold text-[#374151]">{dayLabel(d.day)}</span>
              <span className="text-[#6B7280]">{t("bags", { count: d.quantity })}</span>
              <span dir="ltr" className="text-[#1F2A37] tabular-nums">{d.from} – {d.to}</span>
            </li>
          ))}
        </ul>
        <p className="py-2 text-sm font-bold text-[#0E5C54]">{t("weekly_total", { count: schedule.weeklyQuantity })}</p>
      </div>

      <p className="flex items-center gap-2 text-sm text-[#6B7280]">
        <CalendarClock size={16} className="shrink-0" />
        {schedule.nextOfferAt ? t("next", { date: formatDateTime(schedule.nextOfferAt) }) : t("no_next")}
      </p>

      <div className="mt-auto flex flex-wrap gap-2">
        <Link
          to={`/${lang || "ar"}/Store/Offers/Schedules/${schedule.id}/Edit?page=${page}`}
          className={`${button} bg-[#E8F3F1] text-primary hover:bg-primary hover:text-white`}
        >
          <Pencil size={15} />
          {t("edit")}
        </Link>
        <button
          type="button"
          disabled={isPending}
          // Pausing removes upcoming offers -> confirm first. Resuming doesn't need it.
          onClick={() => (schedule.isActive ? dialogRef.current?.showModal() : toggle(schedule.id))}
          className={`${button} ${
            schedule.isActive ? "bg-[#FEF2F2] text-[#d22e2e] hover:bg-[#FEE2E2]" : "bg-primary text-white hover:brightness-110"
          }`}
        >
          {schedule.isActive ? <Pause size={15} /> : <Play size={15} />}
          {t(schedule.isActive ? "pause" : "resume")}
        </button>
      </div>

      <dialog ref={dialogRef} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl p-6 bg-[#F8F3EF] backdrop:bg-black/40">
        <h2 className="text-xl font-bold text-[#0E5C54]">{t("pause_title")}</h2>
        <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">{t("pause_text")}</p>
        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              toggle(schedule.id);
            }}
            className="flex-1 h-12 rounded-xl bg-[#d22e2e] text-white font-bold cursor-pointer"
          >
            {t("pause")}
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 h-12 rounded-xl bg-white text-[#374151] font-bold cursor-pointer"
          >
            {t("cancel")}
          </button>
        </div>
      </dialog>
    </article>
  );
};

export default ScheduleCard;
