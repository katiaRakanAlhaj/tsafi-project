import {
  createBrowserRouter,
  Outlet,
  redirect,
  useParams,
} from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Wrapper from "./component/wrapper/wrapper";
import Home from "./pages/Home";
import About from "./pages/About";
import Business from "./pages/Business";
import PageNotFound from "./component/PageNotFound";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import StoreLayout from "./component/store/StoreLayout";
import Orders from "./pages/store/Orders";
import OrderDetails from "./pages/store/OrderDetails";
import Offers from "./pages/store/Offers";
import AddOffer from "./pages/store/AddOffer";
import RepostOffer from "./pages/store/RepostOffer";
import EditSchedule from "./pages/store/EditSchedule";
import Legal from "./pages/store/Legal";
import NotificationListener from "./component/notifications/NotificationListener";
const SUPPORTED_LANGS = ["en", "ar"];
const DEFAULT_LANG = "ar";

function isSupported(lang) {
  return !!lang && SUPPORTED_LANGS.includes(lang);
}

function getSavedLanguage() {
  const stored = localStorage.getItem("language");
  return isSupported(stored) ? stored : DEFAULT_LANG;
}

function resolveLanguage(paramLang) {
  return isSupported(paramLang) ? paramLang : getSavedLanguage();
}

function applyLanguage(lang, i18n) {
  const isArabic = lang === "ar";
  const html = document.documentElement;

  if (i18n && i18n.language !== lang) {
    i18n.changeLanguage(lang);
  }
  html.lang = lang;
  html.dir = isArabic ? "rtl" : "ltr";
  html.style.fontFamily = '"Montserrat", sans-serif';
  localStorage.setItem("language", lang);
}

// ---------- Layouts ----------

function LanguageLayout() {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  const activeLang = resolveLanguage(lang);

  useEffect(() => {
    applyLanguage(activeLang, i18n);
  }, [activeLang, i18n]);

  return (
    <>
      {/* Push notifications while the site is open (logged-in stores only) */}
      <NotificationListener />
      <Outlet />
    </>
  );
}

// ---------- Router ----------

export const router = createBrowserRouter([
  // 1. Exact root → single redirect, nothing else.
  {
    path: "/",
    loader: () => redirect(`/${getSavedLanguage()}`),
  },

  // 2. Language-scoped routes. NOT children of "/" — this is the key fix.
  {
    path: "/:lang",
    loader: ({ params, request }) => {
      if (!isSupported(params.lang)) {
        const { pathname, search } = new URL(request.url);
        throw redirect(`/${getSavedLanguage()}${pathname}${search}`);
      }
      return null;
    },
    element: <LanguageLayout />,
    children: [
      // Store dashboard (logged-in stores only)
      {
        path: "Store",
        element: <StoreLayout />,
        children: [
          { index: true, element: <Orders /> },
          { path: "Orders", element: <Orders /> },
          { path: "Orders/:id", element: <OrderDetails /> },
          { path: "Offers", element: <Offers /> },
          { path: "Offers/New", element: <AddOffer /> },
          { path: "Offers/:id/Repost", element: <RepostOffer /> },
          { path: "Offers/Schedules/:id/Edit", element: <EditSchedule /> },
          { path: "Privacy", element: <Legal key="privacy" field="privacy_policy" titleKey="store.nav.privacy" /> },
          { path: "Terms", element: <Legal key="terms" field="terms" titleKey="store.nav.terms" /> },
        ],
      },
      {
        element: <Wrapper />,
        children: [
          { index: true, element: <Home /> },
          { path: "About", element: <About /> },
          { path: "Business", element: <Business /> },
          { path: "SignUp", element: <SignUp /> },
          { path: "Login", element: <Login /> },
          { path: "ForgotPassword", element: <ForgotPassword /> },
          // Same texts for visitors who are not logged in (the footer sends logged-in stores to the dashboard)
          { path: "Privacy", element: <Legal key="privacy" field="privacy_policy" titleKey="store.nav.privacy" standalone /> },
          { path: "Terms", element: <Legal key="terms" field="terms" titleKey="store.nav.terms" standalone /> },

          { path: "*", element: <PageNotFound /> },
        ],
      },
    ],
  },

  // 3. Catch-all unknown URL → saved lang
  {
    path: "*",
    loader: () => redirect(`/${getSavedLanguage()}`),
  },
]);
