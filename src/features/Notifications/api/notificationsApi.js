import client from "@/api/client";
import { unwrap } from "@/api/unwrap";

// GET /v2/notifications   — the logged-in user's notifications
export const fetchNotifications = async () =>
  unwrap(await client.get(`/v2/notifications`));

// POST /v2/notifications/read
//   { id }  -> mark one notification as read
//   {}      -> mark all as read
// (exact body still to be confirmed with the backend)
export const markNotificationsRead = async ({ id } = {}) =>
  unwrap(
    await client.post(`/v2/notifications/read`, id ? { id, notification_id: id } : {}),
  );
