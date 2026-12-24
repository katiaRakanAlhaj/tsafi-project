import { useState } from "react";
import { Link, NavLink, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/images/logo.svg";
import { handleDownloadClick } from "@/utils/openStore";
import { useIsGuest, useIsLoggedIn } from "@/utils/auth";
import { saveLanguageOnServer } from "@/features/Login/api/language";
import { Avatar, UserMenuItems } from "@/component/store/UserMenu";
import { useAccount } from "@/component/store/useAccount";
import NotificationBell from "@/component/notifications/NotificationBell";

const navLinks = [
  { key: "Home", path: "" },
  { key: "Business", path: "Business" },
  { key: "About", path: "About" },
  { key: "sign_up", path: "SignUp" },
  { key: "login", path: "Login" },
];

// `links` comes from the website settings API (data.links)
const NavbarMobile = ({ links }) => {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const { lang } = useParams();
  const [isOpen, setIsOpen] = useState(false);

  // Logged in: hide sign-up / login and show the user card in the menu
  const isLoggedIn = useIsLoggedIn(); // updates on login / logout / expired session
  const isGuest = useIsGuest(); // "Browse as guest" -> "Welcome, Guest" card
  const hasAccountMenu = isLoggedIn || isGuest;
  const account = useAccount(); // store name + image (or "Guest")
  const menuLinks = hasAccountMenu
    ? navLinks.filter((l) => l.key !== "login" && l.key !== "sign_up")
    : navLinks;

  const isAr = i18n.language.startsWith("ar");

  const toggleLanguage = async () => {
    const newLang = isAr ? "en" : "ar";
    try {
      // Logged in: save it on the server (POST /user/language) for notifications
      await saveLanguageOnServer(newLang);
      await i18n.changeLanguage(newLang);
      localStorage.setItem("language", newLang);

      const currentPath = location.pathname;
      const updatedPath = lang
        ? currentPath.replace(/^\/[^/]+/, `/${newLang}`)
        : `/${newLang}${currentPath === "/" ? "" : currentPath}`;

      // assign() already navigates and reloads
      window.location.assign(
        `${updatedPath}${location.search}${location.hash}`,
      );
    } catch (error) {
      console.error("Failed to change language:", error);
    }
  };

  const onDownload = () => {
    setIsOpen(false);
    // Android -> Google Play, iOS -> App Store, otherwise scroll to footer
    handleDownloadClick(links);
  };

  return (
    <div className="relative z-10 w-full lg:hidden">
      <div className="w-full bg-primary">
        <div className="flex justify-between items-center gap-3 h-[5rem] px-4 w-full">
          {/* Logo */}
          <Link to={`/${isAr ? "ar" : "en"}`} className="flex items-center min-w-0">
            {/* On small phones the logo gets smaller, not the buttons */}
            <img
              className="h-[2.5rem] w-auto min-w-0 object-contain object-left"
              src={logo}
              alt="TSAFI Logo"
            />
          </Link>

          {/* Right side: Language + Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            {isLoggedIn && <NotificationBell />}
            {hasAccountMenu && (
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label={account.name || "Account"}
                className="cursor-pointer shrink-0"
              >
                <Avatar name={account.name} image={account.image} className="size-9 text-sm ring-2 ring-white/30" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              className="text-white font-bold text-[1rem] hover:text-white/80 transition-colors cursor-pointer"
              aria-label="Change language"
            >
              {isAr ? "EN" : "AR"}
            </button>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="text-white cursor-pointer p-1"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                // Close (X) icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                // Hamburger icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Dropdown menu */}
        {isOpen && (
          <div className="bg-primary border-t border-white/10 px-4 pb-4">
            {hasAccountMenu && (
              <div className="mt-4 bg-white rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-black/5">
                  <Avatar name={account.name} image={account.image} className="size-11 text-base" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#6B7280]">{t("store.user_menu.welcome")}</p>
                    <p className="font-bold text-[#1F2A37] truncate">{account.name}</p>
                    {account.isPending && (
                      <p className="text-xs text-[#B7791F]">{t("store.user_menu.under_review")}</p>
                    )}
                  </div>
                </div>
                <div className="p-2 flex flex-col">
                  <UserMenuItems
                    onNavigate={() => setIsOpen(false)}
                    itemClass="flex items-center gap-3 px-2 py-2 rounded-xl text-[0.95rem] text-[#374151] hover:bg-[#F8F8F7] cursor-pointer w-full text-start"
                  />
                </div>
              </div>
            )}
            <nav className="flex flex-col gap-3 text-white text-[1.1rem] mt-2">
              {menuLinks.map((link) => (
                <NavLink
                  key={link.key}
                  to={link.path}
                  end
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `hover:text-white/80 transition-colors py-2 ${isActive ? "font-bold" : ""}`
                  }
                >
                  {t(`menu.${link.key}`)}
                </NavLink>
              ))}
            </nav>

            <button
              onClick={onDownload}
              type="button"
              className="mt-3 w-full bg-white text-primary font-bold px-[1.6rem] py-[0.8rem] rounded-xl hover:bg-gray-100 transition-colors whitespace-nowrap text-[1rem] cursor-pointer"
            >
              {t("download_app")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NavbarMobile;