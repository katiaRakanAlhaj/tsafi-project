import client from "@/api/client";
import { unwrap } from "@/api/unwrap";

// GET /v2/notifications?page=1&per_page=20   (Postman: "جلب الاشعارات")
export const fetchNotifications = async () =>
  unwrap(await client.get(`/v2/notifications`, { params: { page: 1, per_page: 20 } }));

// POST /v2/notifications/read
//   { ids: [51, 52] } -> mark these as read   (Postman: "تعليم إشعارات محددة كمقروءة")
//   no body           -> mark ALL as read      (Postman: "تعليم الكل مقروء")
export const markNotificationsRead = async ({ id, ids } = {}) => {
  const list = ids || (id != null ? [id] : null);
  return unwrap(
    list ? await client.post(`/v2/notifications/read`, { ids: list }) : await client.post(`/v2/notifications/read`),
  );
};
