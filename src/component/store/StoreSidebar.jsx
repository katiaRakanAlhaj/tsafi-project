import { Link, NavLink, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Globe, Home, LogIn, LogOut, Store, X } from "lucide-react";
import logo from "@/assets/images/logo.svg";
import { useLogoutAndLeave } from "@/features/Login/hook/useLogout";
import { clearGuest, setPendingStore } from "@/utils/auth";
import { saveLanguageOnServer } from "@/features/Login/api/language";
import { Avatar } from "./UserMenu";
import { useAccount } from "./useAccount";
import { LEGAL_LINKS, STORE_LINKS } from "./storeLinks";

const itemBase =
  "flex items-center gap-3.5 px-6 py-3.5 text-[0.95rem] transition-colors w-full text-start cursor-pointer";

// Store dashboard side menu (like "My Profile / My Orders / … / Logout")
const StoreSidebar = ({ onNavigate, onClose }) => {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const { lang } = useParams();
  const prefix = `/${lang || "ar"}`;
  const isAr = i18n.language.startsWith("ar");
  const account = useAccount(); // store name + image (or "Guest")
  const guest = account.isGuest; // guest: no store pages, no logout
  const { mutate: logout, isPending } = useLogoutAndLeave();

  const toggleLanguage = async () => {
    const newLang = isAr ? "en" : "ar";
    // Save it on the server (POST /user/language) for notifications
    await saveLanguageOnServer(newLang);
    localStorage.setItem("language", newLang);
    const path = location.pathname.replace(/^\/[^/]+/, `/${newLang}`);
    window.location.assign(`${path}${location.search}`);
  };

  const navClass = ({ isActive }) =>
    `${itemBase} ${
      isActive
        ? "bg-primary text-white font-bold"
        : "text-[#374151] hover:bg-[#EEF3F2]"
    }`;

  return (
    <aside className="h-full w-full flex flex-col bg-[#FAFAF9]">
      {/* Logo */}
      <div className="h-[4.5rem] shrink-0 bg-primary flex items-center justify-between px-6">
        <Link to={prefix} onClick={onNavigate} aria-label="Home">
          <img src={logo} alt="TSAFI" className="h-[1.75rem] w-auto" />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("store.close_menu")}
            className="lg:hidden text-white p-1 cursor-pointer"
          >
            <X size={24} />
          </button>
        )}
      </div>

      {/* Welcome, name */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-black/5">
        <Avatar name={account.name} image={account.image} className="size-12 text-base" />
        <div className="min-w-0">
          <p className="text-xs text-[#6B7280]">{t("store.user_menu.welcome")}</p>
          <p className="font-bold text-[#1F2A37] truncate">{account.name}</p>
          {account.isPending && (
            <p className="text-xs text-[#B7791F]">{t("store.user_menu.under_review")}</p>
          )}
        </div>
      </div>

      {/* Dashboard pages */}
      {!guest && (
      <nav className="py-3 flex flex-col">
        {STORE_LINKS.map(({ key, path, icon: Icon, end }) => (
          <NavLink key={key} to={`${prefix}/${path}`} end={end} onClick={onNavigate} className={navClass}>
            <Icon size={20} strokeWidth={1.75} />
            {t(`store.nav.${key}`)}
          </NavLink>
        ))}
      </nav>
      )}

      {/* Privacy policy / Terms (text from the API) */}
      <nav className={`py-3 flex flex-col ${guest ? "" : "border-t border-black/5"}`}>
        {LEGAL_LINKS.map(({ key, path, icon: Icon }) => (
          <NavLink key={key} to={`${prefix}/${path}`} onClick={onNavigate} className={navClass}>
            <Icon size={20} strokeWidth={1.75} />
            {t(`store.nav.${key}`)}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-black/5 py-3 flex flex-col">
        <Link to={prefix} onClick={onNavigate} className={`${itemBase} text-[#374151] hover:bg-[#EEF3F2]`}>
          <Home size={20} strokeWidth={1.75} />
          {t("store.nav.home")}
        </Link>
        <button type="button" onClick={toggleLanguage} className={`${itemBase} text-[#374151] hover:bg-[#EEF3F2]`}>
          <Globe size={20} strokeWidth={1.75} />
          {isAr ? "English" : "العربية"}
        </button>
        {guest ? (
          // Guest: log in / create a store account (ends guest mode)
          <>
            <Link to={`${prefix}/Login`} onClick={() => { clearGuest(); onNavigate?.(); }} className={`${itemBase} text-primary font-semibold hover:bg-[#EEF3F2]`}>
              <LogIn size={20} strokeWidth={1.75} className="rtl:rotate-180" />
              {t("store.nav.login")}
            </Link>
            <Link to={`${prefix}/SignUp`} onClick={() => { clearGuest(); setPendingStore(null); onNavigate?.(); }} className={`${itemBase} text-[#374151] hover:bg-[#EEF3F2]`}>
              <Store size={20} strokeWidth={1.75} />
              {t("store.nav.sign_up")}
            </Link>
          </>
        ) : (
        <button
          type="button"
          onClick={() => logout()}
          disabled={isPending}
          className={`${itemBase} text-[#d22e2e] hover:bg-[#FEF2F2] disabled:opacity-60 disabled:cursor-wait`}
        >
          {isPending ? (
            <span className="size-5 border-2 border-[#d22e2e] border-t-transparent rounded-full animate-spin" />
          ) : (
            <LogOut size={20} strokeWidth={1.75} className="rtl:rotate-180" />
          )}
          {t("store.nav.logout")}
        </button>
        )}
      </div>
    </aside>
  );
};

export default StoreSidebar;
