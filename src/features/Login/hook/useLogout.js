import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { logoutRequest } from "../api/logout";
import { clearAuth } from "@/utils/auth";
import { deleteFcmToken } from "@/lib/firebase";

// Calls POST /logout, then always clears the local session —
// even if the request fails (e.g. the token already expired),
// so the user is never stuck logged in on this device.
export const useLogout = (options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutRequest,
    ...options,
    onSettled: (...args) => {
      deleteFcmToken(); // stop push notifications to this browser (fire and forget)
      clearAuth();
      queryClient.clear(); // drop the store's cached orders/offers
      options.onSettled?.(...args);
    },
  });
};

// Logout + toast + go to the login page (used by the user menu and the sidebar)
export const useLogoutAndLeave = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  return useLogout({
    onSuccess: (res) => toast.success(res?.message || i18next.t("store.nav.logged_out")),
    onSettled: () => navigate(`/${lang || "ar"}/Login`, { replace: true }),
  });
};
