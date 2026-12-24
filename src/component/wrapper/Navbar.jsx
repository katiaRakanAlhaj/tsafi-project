import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/images/logo.svg";
import { scrollToDownload } from "@/utils/scrollToDownload";
import { useIsGuest, useIsLoggedIn } from "@/utils/auth";
import { saveLanguageOnServer } from "@/features/Login/api/language";
import UserMenu from "@/component/store/UserMenu";
import NotificationBell from "@/component/notifications/NotificationBell";
// import logoAr from "@/assets/images/logo-ar.svg"; // Arabic logo (تصافي), if you have a separate file

const navLinks = [
  { key: "Home", path: "" },
  { key: "Business", path: "Business" },
  { key: "About", path: "About" },
  { key: "sign_up", path: "SignUp" },
  { key: "login", path: "Login" },
];

const Navbar = () => {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useParams();

  const isAr = i18n.language.startsWith("ar");

  // Logged in: hide sign-up / login — the "Welcome, name" menu replaces them
  const isLoggedIn = useIsLoggedIn(); // updates on login / logout / expired session
  const isGuest = useIsGuest(); // "Browse as guest" -> "Welcome, Guest" menu
  const links = isLoggedIn || isGuest
    ? navLinks.filter((l) => l.key !== "login" && l.key !== "sign_up")
    : navLinks;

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

      // assign() already navigates and reloads, so navigate() is redundant
      window.location.assign(
        `${updatedPath}${location.search}${location.hash}`,
      );
    } catch (error) {
      console.error("Failed to change language:", error);
    }
  };

  return (
    <div className="relative z-10 w-full">
      <div className="w-full bg-primary">
        {/* dir="ltr" keeps the layout identical in Arabic: logo left, toggle right */}
        <div
          // dir="ltr"
          className="container5 mx-auto flex justify-between items-center h-[7rem] px-4 w-full"
        >
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link to={`/${isAr ? "ar" : "en"}`}>
              <img
                className="w-[13rem] object-contain"
                src={logo /* isAr ? logoAr : logo */}
                alt="TSAFI Logo"
              />
            </Link>
          </div>

          {/* Links + download + language */}
          <div className="flex items-center gap-6">
            <nav
              className={`hidden lg:flex items-center gap-5 text-white ${i18n.language === "ar" ? "text-[1.1rem]" : "text-[1.1rem]"}`}
            >
              {links.map((link, index) => (
                <div key={link.key} className="flex items-center gap-4">
                  {/* Current page in bold. The hidden bold copy (after:) keeps the width
                      the same, so the other items don't move */}
                  <NavLink
                    to={link.path}
                    end
                    dir={isAr ? "rtl" : "ltr"}
                    data-label={t(`menu.${link.key}`)}
                    className={({ isActive }) =>
                      `flex flex-col items-center hover:text-white/80 transition-colors whitespace-nowrap after:content-[attr(data-label)] after:font-bold after:h-0 after:overflow-hidden after:invisible ${
                        isActive ? "font-bold" : ""
                      }`
                    }
                  >
                    {t(`menu.${link.key}`)}
                  </NavLink>

                  {index !== links.length - 1 && (
                    <span className="text-white/40">|</span>
                  )}
                </div>
              ))}
            </nav>

            <button
              onClick={scrollToDownload}
              type="button"
              dir={isAr ? "rtl" : "ltr"}
              className="bg-white text-primary font-bold w-[10rem] py-[0.8rem] rounded-xl hover:bg-gray-100 transition-colors whitespace-nowrap text-[1rem] cursor-pointer"
            >
              {t("download_app")}
            </button>

            {isLoggedIn && <NotificationBell />}
            {(isLoggedIn || isGuest) && <UserMenu />}

            <button
              type="button"
              onClick={toggleLanguage}
              className="text-white font-bold hover:text-white/80 transition-colors cursor-pointer"
              aria-label="Change language"
            >
              {isAr ? "EN" : "AR"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
