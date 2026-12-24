import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import logo from "@/assets/images/logo.svg";
import { useIsGuest, useIsLoggedIn } from "@/utils/auth";
import StoreSidebar from "./StoreSidebar";
import { Avatar } from "./UserMenu";
import { useAccount } from "./useAccount";
import NotificationBell from "@/component/notifications/NotificationBell";

// Store dashboard layout. Only reachable when logged in.
// Desktop (lg+): fixed side menu + content.
// Mobile/tablet: top bar + side menu as a drawer.
// Dashboard pages a guest may open (everything else needs a token)
const GUEST_PAGES = /\/Store\/(Privacy|Terms)\/?$/i;

const StoreLayout = () => {
  const { lang } = useParams();
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const account = useAccount(); // store name + image
  const loggedIn = useIsLoggedIn();
  const guest = useIsGuest();
  const { pathname } = useLocation();

  // lock page scroll + close with Escape while the drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (!loggedIn && !guest) {
    return <Navigate to={`/${lang || "ar"}/Login`} replace />;
  }
  // Guest: only the pages that don't need a token (Privacy / Terms)
  if (guest && !GUEST_PAGES.test(pathname)) {
    // A store waiting for approval comes here from its notification -> log in
    const target = account.isPending ? "Login" : "Store/Privacy";
    return <Navigate to={`/${lang || "ar"}/${target}`} replace />;
  }

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen bg-[#F4F5F4] lg:flex">
      {/* Desktop side menu */}
      <div className="hidden lg:block w-[17rem] xl:w-[18.5rem] shrink-0 border-e border-black/5">
        <div className="sticky top-0 h-screen">
          <StoreSidebar />
        </div>
      </div>

      {/* Mobile / tablet top bar */}
      <header className="lg:hidden sticky top-0 z-30 h-16 bg-primary px-4 flex items-center justify-between shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={t("store.open_menu")}
          aria-expanded={drawerOpen}
          className="text-white p-1 cursor-pointer"
        >
          <Menu size={26} />
        </button>
        <Link to={`/${lang || "ar"}`} aria-label="Home">
          <img src={logo} alt="TSAFI" className="h-7 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          {!guest && <NotificationBell />}
          <button type="button" onClick={() => setDrawerOpen(true)} aria-label={account.name} className="cursor-pointer">
            <Avatar name={account.name} image={account.image} className="size-9 text-sm ring-2 ring-white/30" />
          </button>
        </div>
      </header>

      {/* Mobile / tablet drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="absolute inset-0 bg-black/40" onClick={closeDrawer} />
        <div
          role="dialog"
          aria-modal="true"
          className={`absolute inset-y-0 start-0 w-[85%] max-w-[20rem] shadow-2xl transition-transform duration-300 ${
            drawerOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
          }`}
        >
          <StoreSidebar onNavigate={closeDrawer} onClose={closeDrawer} />
        </div>
      </div>

      {/* Page content */}
      <main className="flex-1 min-w-0">
        {/* Desktop: bell at the top of the content */}
        {!guest && (
          <div className="hidden lg:flex justify-end max-w-[75rem] mx-auto px-8 pt-5 -mb-4">
            <div className="bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
              <NotificationBell variant="light" />
            </div>
          </div>
        )}
        <div className="max-w-[75rem] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default StoreLayout;
