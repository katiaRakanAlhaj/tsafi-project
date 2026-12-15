import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchNotifications, markNotificationsRead } from "../api/notificationsApi";
import { extractNotifications } from "../api/normalize";
import { useIsLoggedIn } from "@/utils/auth";

export const NOTIFICATIONS_KEY = ["notifications"];
const POLL_MS = 60_000;

/**
 * The list + unread count.
 *
 * Several bells can be on the page at once (desktop + mobile navbar, dashboard),
 * and each one would start its own timer. So only ONE place polls:
 * NotificationListener (mounted once for the whole site) passes { poll: true }.
 * The bells just read the same shared data — no extra requests.
 * A push that arrives refreshes it right away (the listener invalidates this key).
 */
export const useNotifications = ({ poll = false } = {}) => {
  const loggedIn = useIsLoggedIn();
  return useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: fetchNotifications,
    select: extractNotifications,
    enabled: loggedIn,
    refetchInterval: poll ? POLL_MS : false,
    refetchIntervalInBackground: false, // don't poll while the tab is hidden
    staleTime: POLL_MS, // a bell opening/mounting reuses fresh data instead of refetching
    retry: (count, error) => error?.response?.status !== 401 && count < 1,
  });
};

// { id } marks one; no id marks all. Re-syncs the list afterwards.
export const useMarkRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationsRead,
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  });
};
