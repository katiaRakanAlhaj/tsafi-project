import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown, LogIn, LogOut, Store } from "lucide-react";
import i18next from "i18next";
import { clearGuest, getInitials, setPendingStore, useIsGuest } from "@/utils/auth";
import { useAccount } from "./useAccount";
import { useLogoutAndLeave } from "@/features/Login/hook/useLogout";
import { DASHBOARD_LINK, GUEST_DASHBOARD_LINK } from "./storeLinks";

const t = (key, opts) => i18next.t(`store.user_menu.${key}`, opts);

// Store image if there is one (and it loads), otherwise the name's initials
export const Avatar = ({ name, image, className = "size-10 text-sm" }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (image && failedSrc !== image) {
    return (
      <img
        src={image}
        alt={name || ""}
        onError={() => setFailedSrc(image)}
        className={`shrink-0 rounded-full object-cover bg-white ${className}`}
      />
    );
  }
  return (
    <span
      className={`shrink-0 rounded-full bg-[#ff914d] text-[#102a2a] font-bold flex items-center justify-center ${className}`}
    >
      {getInitials(name) || "?"}
    </span>
  );
};

// Menu items shared by the dropdown and the mobile menu
export const UserMenuItems = ({ onNavigate, itemClass }) => {
  const { lang } = useParams();
  const prefix = `/${lang || "ar"}`;
  const { mutate: logout, isPending } = useLogoutAndLeave();
  const guest = useIsGuest();

  return (
    <>
      {/* Only the dashboard here — orders/offers live inside the dashboard's side menu */}
      {[guest ? GUEST_DASHBOARD_LINK : DASHBOARD_LINK].map(({ key, path, icon: Icon }) => (
        <Link key={key} to={`${prefix}/${path}`} onClick={onNavigate} className={itemClass}>
          <span className="size-9 rounded-full bg-[#F3F4F6] text-[#374151] flex items-center justify-center shrink-0">
            <Icon size={17} />
          </span>
          {i18next.t(`store.nav.${key}`)}
        </Link>
      ))}
      <div className="h-px bg-black/5 my-1" />
      {guest ? (
        // Guest: no logout — offer log in / create a store account (ends guest mode)
        <>
          <Link to={`${prefix}/Login`} onClick={() => { clearGuest(); onNavigate?.(); }} className={`${itemClass} text-primary font-semibold`}>
            <span className="size-9 rounded-full bg-[#EEF3F2] text-primary flex items-center justify-center shrink-0">
              <LogIn size={17} className="rtl:rotate-180" />
            </span>
            {i18next.t("store.nav.login")}
          </Link>
          <Link to={`${prefix}/SignUp`} onClick={() => { clearGuest(); setPendingStore(null); onNavigate?.(); }} className={itemClass}>
            <span className="size-9 rounded-full bg-[#F3F4F6] text-[#374151] flex items-center justify-center shrink-0">
              <Store size={17} />
            </span>
            {i18next.t("store.nav.sign_up")}
          </Link>
        </>
      ) : (
      <button
        type="button"
        onClick={() => logout()}
        disabled={isPending}
        className={`${itemClass} text-[#d22e2e] disabled:opacity-60 disabled:cursor-wait`}
      >
        <span className="size-9 rounded-full bg-[#FEF2F2] text-[#d22e2e] flex items-center justify-center shrink-0">
          {isPending ? (
            <span className="size-4 border-2 border-[#d22e2e] border-t-transparent rounded-full animate-spin" />
          ) : (
            <LogOut size={17} className="rtl:rotate-180" />
          )}
        </span>
        {i18next.t("store.nav.logout")}
      </button>
      )}
    </>
  );
};

// "Welcome / name" button + dropdown, for the site navbar (on the green header)
const UserMenu = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { name, image, mobile, isPending } = useAccount(); // store name + image

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 cursor-pointer text-white"
      >
        <Avatar name={name} image={image} className="size-11 text-base ring-2 ring-white/30" />
        <span className="hidden xl:flex flex-col items-start leading-tight">
          <span className="text-xs text-white/75">{t("welcome")}</span>
          <span className="text-base font-bold max-w-[9rem] truncate">{name}</span>
        </span>
        <ChevronDown
          size={16}
          className={`hidden xl:block transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 mt-3 w-72 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-black/5 overflow-hidden z-50"
        >
          <div className="flex items-center gap-3 px-5 py-4 border-b border-black/5">
            <Avatar name={name} image={image} className="size-12 text-base" />
            <div className="min-w-0">
              <p className="font-bold text-[#1F2A37] truncate" dir="auto">{name}</p>
              {isPending && <p className="text-xs text-[#B7791F]">{t("under_review")}</p>}
              {mobile && mobile !== name && (
                <p dir="ltr" className="text-xs text-[#6B7280] text-start">
                  +{String(mobile).replace(/^\+/, "")}
                </p>
              )}
            </div>
          </div>
          <div className="p-2 flex flex-col">
            <UserMenuItems
              onNavigate={() => setOpen(false)}
              itemClass="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#374151] hover:bg-[#F8F8F7] cursor-pointer w-full text-start"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
