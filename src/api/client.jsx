// src/api/axios.js
import axios from "axios";
import toast from "react-hot-toast";
import i18n from "../i18n/i18n";
import { clearAuth } from "@/utils/auth";

const api = axios.create({
  baseURL: "https://tsafi.e-solutionsgroup.org/api",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper: always resolve a valid language, never undefined
const getLang = () => {
  const lang =
    i18n?.resolvedLanguage ||
    i18n?.language ||
    localStorage.getItem("i18nextLng") ||
    "ar";
  // normalize: "ar-SA" -> "ar"
  return lang.split("-")[0];
};

// Attach `Accept-Language` header to every request (no query params)
api.interceptors.request.use(
  (config) => {
    const lang = getLang();

    // Works with Axios 1.x (AxiosHeaders) and older versions
    if (typeof config.headers?.set === "function") {
      config.headers.set("Accept-Language", lang);
    } else {
      config.headers = config.headers || {};
      config.headers["Accept-Language"] = lang;
    }

    // Attach auth token (saved after login) if present
    const token = localStorage.getItem("token");
    if (token) {
      if (typeof config.headers?.set === "function") {
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }

    if (import.meta.env?.DEV) {
      console.log("[axios] Accept-Language header:", lang, "->", config.url);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: log the response language to confirm the backend honored it
api.interceptors.response.use(
  (response) => {
    if (import.meta.env?.DEV) {
      const cl = response.headers?.["content-language"];
      if (cl) console.log("[axios] Content-Language from server:", cl);
    }
    return response;
  },
  (error) => {
    handleExpiredSession(error);
    return Promise.reject(error);
  }
);

// The server answered 401 to a request that carried our token -> that session is
// gone (account deleted, token revoked/expired, logged out on another device).
// Log out here too: hide "Welcome" + the bell, stop calling protected APIs,
// and let the user log in to another account or create a new store.
// (A 401 from the login request itself is just a wrong password — not this.)
let expiredHandled = false;
function handleExpiredSession(error) {
  const status = error?.response?.status;
  const config = error?.config || {};
  const auth =
    typeof config.headers?.get === "function"
      ? config.headers.get("Authorization")
      : config.headers?.Authorization;
  const isAuthCall = /\/(login|logout)$/.test(config.url || "");
  if (status !== 401 || !auth || isAuthCall) return;

  // only if the token that failed is still the one we have (not already replaced by a new login)
  if (auth !== `Bearer ${localStorage.getItem("token")}`) return;

  clearAuth();
  if (expiredHandled) return; // several requests can fail at once — one message is enough
  expiredHandled = true;
  setTimeout(() => (expiredHandled = false), 3000);

  toast.error(i18n.t("auth.session_expired"));
  const lang = getLang();
  if (/\/Store(\/|$)/.test(window.location.pathname)) {
    window.location.assign(`/${lang}/Login`);
  }
}

export default api;