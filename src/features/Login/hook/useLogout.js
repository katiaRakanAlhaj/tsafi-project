import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutRequest } from "../api/logout";
import { clearAuth } from "@/utils/auth";

// Calls POST /logout, then always clears the local session —
// even if the request fails (e.g. the token already expired),
// so the user is never stuck logged in on this device.
export const useLogout = (options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutRequest,
    ...options,
    onSettled: (...args) => {
      clearAuth();
      queryClient.clear(); // drop the store's cached orders/offers
      options.onSettled?.(...args);
    },
  });
};
