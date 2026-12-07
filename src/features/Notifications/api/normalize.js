// The response of GET /v2/notifications isn't documented yet, so this reads the
// common field names (Laravel database notifications and custom tables).
// If something shows up empty, fix the field name here only.

const first = (...values) => values.find((v) => v !== undefined && v !== null && v !== "");

const parseData = (d) => {
  if (!d) return {};
  if (typeof d === "string") {
    try {
      return JSON.parse(d);
    } catch {
      return {};
    }
  }
  return d;
};

export const normalizeNotification = (n) => {
  const data = parseData(n?.data);
  const readAt = first(n?.read_at, data?.read_at);
  const isRead =
    readAt != null ||
    n?.is_read === true ||
    n?.is_read === 1 ||
    n?.read === true ||
    n?.seen === true;

  return {
    id: first(n?.id, n?.notification_id),
    title: first(n?.title, data?.title, n?.notification?.title, ""),
    body: first(n?.body, n?.message, data?.body, data?.message, n?.content, n?.text, ""),
    type: first(n?.type, data?.type, ""),
    orderId: first(n?.order_id, data?.order_id, data?.orderId, data?.id_order, data?.order?.id),
    createdAt: first(n?.created_at, n?.date, data?.created_at),
    isRead,
  };
};

// Accepts [..], { data: [..] }, { items: [..] }, { notifications: [..] }, paginated { data: { data } }
export const extractNotifications = (body) => {
  const d = body?.data ?? body;
  const list = Array.isArray(d)
    ? d
    : Array.isArray(d?.data)
      ? d.data
      : Array.isArray(body?.items)
        ? body.items
        : Array.isArray(body?.notifications)
          ? body.notifications
          : [];
  const items = list.map(normalizeNotification);
  const unreadFromServer = first(
    body?.unread_count,
    body?.meta?.unread_count,
    body?.data?.unread_count,
  );
  return {
    items,
    unread: unreadFromServer != null ? Number(unreadFromServer) : items.filter((i) => !i.isRead).length,
  };
};
