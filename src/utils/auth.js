import { useSyncExternalStore } from "react";

// Helpers around the token/user saved after login.
// Every change fires AUTH_EVENT, so the navbar, the bell, the dashboard…
// update right away (no page reload) when the user logs in, logs out,
// or the server says the session is no longer valid.

const AUTH_EVENT = "tsafi:auth-changed";
const notify = () => window.dispatchEvent(new Event(AUTH_EVENT));

export const getToken = () => {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

// Called after a successful login
export const setAuth = ({ token, user }) => {
  try {
    if (token) localStorage.setItem("token", token);
    if (user) localStorage.setItem("user", JSON.stringify(user));
  } catch {
    /* ignore */
  }
  notify();
};

export const clearAuth = () => {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch {
    /* ignore */
  }
  notify();
};

// Re-render when the session changes (this tab, or another tab via "storage")
const subscribe = (callback) => {
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};

/** true while a user is logged in; components using it update on login/logout */
export const useIsLoggedIn = () => useSyncExternalStore(subscribe, () => !!getToken());

// "jalal qaism" -> "JQ"
export const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
