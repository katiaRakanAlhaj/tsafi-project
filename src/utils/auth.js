import { useMemo, useSyncExternalStore } from "react";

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
    localStorage.removeItem(GUEST_KEY); // a real login ends guest mode
    localStorage.removeItem(PENDING_KEY);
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

// ---------- Guest ("Browse as guest" on the login page) ----------
// A guest has no token: in the dashboard they only see Privacy policy,
// Terms, language and home page (store pages need a token).
const GUEST_KEY = "guest";

// ---------- Store waiting for the admin's approval (just signed up) ----------
// { name, image } — it has no token yet, so it can open the same pages as a guest,
// but "Welcome" shows the store's name and image.
const PENDING_KEY = "pending_store";

const readPending = () => {
  try {
    return getToken() ? null : localStorage.getItem(PENDING_KEY);
  } catch {
    return null;
  }
};

const parsePending = (raw) => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getPendingStore = () => parsePending(readPending());

export const setPendingStore = (store) => {
  try {
    if (store) localStorage.setItem(PENDING_KEY, JSON.stringify(store));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
  notify();
};

export const isGuest = () => {
  try {
    return !getToken() && (localStorage.getItem(GUEST_KEY) === "1" || !!readPending());
  } catch {
    return false;
  }
};

export const setGuest = () => {
  try {
    localStorage.setItem(GUEST_KEY, "1");
  } catch {
    /* ignore */
  }
  notify();
};

export const clearGuest = () => {
  try {
    localStorage.removeItem(GUEST_KEY);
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

/** true while browsing without a token: a guest, or a store waiting for approval */
export const useIsGuest = () => useSyncExternalStore(subscribe, isGuest);

/** { name, image } of the store waiting for approval, or null */
export const usePendingStore = () => {
  const raw = useSyncExternalStore(subscribe, readPending);
  return useMemo(() => parsePending(raw), [raw]);
};

// "jalal qaism" -> "JQ"
export const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
