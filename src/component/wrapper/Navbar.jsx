import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/images/logo.svg";
import { scrollToDownload } from "@/utils/scrollToDownload";
import { getToken } from "@/utils/auth";
// import logoAr from "@/assets/images/logo-ar.svg"; // Arabic logo (تصافي), if you have a separate file

const navLinks = [
  { key: "Home", path: "" },
  { key: "About", path: "About" },
  // { key: "sign_up", path: "SignUp" },
  // { key: "login", path: "Login" },
];

const MY_STORE_LINK = { key: "my_store", path: "Store/Orders" };

const Navbar = () => {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useParams();

  const isAr = i18n.language.startsWith("ar");

  // Logged in: "متجري" (store dashboard) instead of the login link.
  // Logged out: the normal links, no "متجري".
  const links = getToken()
    ? navLinks.map((l) => (l.key === "login" ? MY_STORE_LINK : l))
    : navLinks;

  const toggleLanguage = async () => {
    const newLang = isAr ? "en" : "ar";
    try {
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
              className={`hidden lg:flex items-center gap-5 text-white ${i18n.language === "ar" ? "text-[1.3rem]" : "text-[1.2rem]"}`}
            >
              {links.map((link, index) => (
                <div key={link.key} className="flex items-center gap-4">
                  <Link
                    to={link.path}
                    dir={isAr ? "rtl" : "ltr"}
                    className="hover:text-white/80 transition-colors whitespace-nowrap"
                  >
                    {t(`menu.${link.key}`)}
                  </Link>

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
              className="bg-white text-primary font-bold w-[13rem] py-[1rem] rounded-xl hover:bg-gray-100 transition-colors whitespace-nowrap text-[1.1rem] cursor-pointer"
            >
              {t("download_app")}
            </button>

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
