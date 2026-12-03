import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ClipboardList, LogOut, Menu, Plus, Tag, X } from "lucide-react";
import logo from "@/assets/images/logo.svg";
import toast from "react-hot-toast";
import { getInitials, getUser } from "@/utils/auth";
import { useLogout } from "@/features/Login/hook/useLogout";

const links = [
  { key: "orders", path: "Store/Orders", icon: ClipboardList },
  { key: "offers", path: "Store/Offers", icon: Tag, end: true },
];

const StoreNavbar = () => {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useParams();
  const prefix = `/${lang || "ar"}`;
  const isAr = i18n.language.startsWith("ar");

  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef(null);
  const user = getUser();
  const name = user?.name || "";

  useEffect(() => {
    const onDown = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const toggleLanguage = () => {
    const newLang = isAr ? "en" : "ar";
    localStorage.setItem("language", newLang);
    const path = location.pathname.replace(/^\/[^/]+/, `/${newLang}`);
    window.location.assign(`${path}${location.search}`);
  };

  // POST /logout, then clear the session and go to Login (even if the call fails)
  const { mutate: logout, isPending: loggingOut } = useLogout({
    onSuccess: (res) => toast.success(res?.message || t("store.nav.logged_out")),
    onSettled: () => navigate(`${prefix}/Login`, { replace: true }),
  });

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 h-10 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
      isActive ? "bg-white text-primary" : "text-white/90 hover:bg-white/10"
    }`;

  return (
    <header className="sticky top-0 z-30 bg-primary shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
      <div className="max-w-[75rem] mx-auto h-[4.5rem] px-4 flex items-center justify-between gap-4">
        <Link to={prefix} className="shrink-0" aria-label="Home">
          <img src={logo} alt="TSAFI" className="h-[1.75rem] w-auto" />
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          {links.map(({ key, path, icon: Icon, end }) => (
            <NavLink key={key} to={`${prefix}/${path}`} end={end} className={linkClass}>
              <Icon size={17} />
              {t(`store.nav.${key}`)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to={`${prefix}/Store/Offers/New`}
            className="hidden sm:flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#52D1A1] text-[#063b33] text-sm font-bold hover:brightness-95 transition"
          >
            <Plus size={17} strokeWidth={2.5} />
            {t("store.nav.add_offer")}
          </Link>

          <button
            type="button"
            onClick={toggleLanguage}
            className="text-white font-bold text-sm hover:text-white/80 cursor-pointer"
            aria-label="Change language"
          >
            {isAr ? "EN" : "AR"}
          </button>

          <div ref={userRef} className="relative">
            <button
              type="button"
              onClick={() => setUserOpen((p) => !p)}
              aria-haspopup="menu"
              aria-expanded={userOpen}
              className="size-10 rounded-full bg-[#ff914d] text-[#102a2a] text-sm font-bold flex items-center justify-center cursor-pointer"
              title={name}
            >
              {getInitials(name) || "?"}
            </button>
            {userOpen && (
              <div
                role="menu"
                className="absolute end-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-black/5 overflow-hidden"
              >
                {name && (
                  <div className="px-4 py-3 border-b border-black/5">
                    <p className="text-sm font-bold text-[#1F2A37] truncate">{name}</p>
                    {user?.mobile && (
                      <p dir="ltr" className="text-xs text-[#6B7280] text-start">
                        {user.mobile}
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => logout()}
                  disabled={loggingOut}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#d22e2e] hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {loggingOut ? (
                    <span className="size-4 border-2 border-[#d22e2e] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <LogOut size={16} className="rtl:rotate-180" />
                  )}
                  {t("store.nav.logout")}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            className="md:hidden text-white p-1 cursor-pointer"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          onClick={() => setMenuOpen(false)}
          className="md:hidden flex flex-col gap-1 px-4 pb-4 pt-2 border-t border-white/10"
        >
          {links.map(({ key, path, icon: Icon, end }) => (
            <NavLink key={key} to={`${prefix}/${path}`} end={end} className={linkClass}>
              <Icon size={17} />
              {t(`store.nav.${key}`)}
            </NavLink>
          ))}
          <NavLink to={`${prefix}/Store/Offers/New`} className={linkClass}>
            <Plus size={17} />
            {t("store.nav.add_offer")}
          </NavLink>
        </nav>
      )}
    </header>
  );
};

export default StoreNavbar;
