import client from "@/api/client";
import { unwrap } from "@/api/unwrap";

// ---------- Orders ----------

// GET /v2/restaurant/orders?status[]=pending   (Postman: "طلبات المتجر مع فلاتر")
// status: "pending" (قيد الانتظار) | "done" (المقبولة)
// page:   1, 2, 3 ... (10 orders per page)
// -> { message, data: [orders], meta: { current_page, per_page, total, last_page, has_more } }
export const fetchOrders = async (status, page = 1) =>
  unwrap(
    await client.get(`/v2/restaurant/orders`, {
      params: { "status[]": status, page },
    }),
  );

// GET /orders/show/{id}   (Postman: "تفاصيل طلب للمتجر")
export const fetchOrder = async (id) =>
  unwrap(await client.get(`/orders/show/${id}`));

// POST /orders/acceptOrder { id_order, code }   (Postman: "قبول/استلام الطلب")
// `code` is the order number from the order itself, e.g. "ORD-6B1E5F04C8E03".
export const acceptOrder = async ({ id_order, code }) =>
  unwrap(await client.post(`/orders/acceptOrder`, { id_order, code }));

// ---------- Offers ----------

// GET /meals/my-offers   (Postman: "عروضي للمتجر")
// No filter: we get all offers once and split them by `is_active`
// (true -> النشطة, false -> المنتهية).
export const fetchMyOffers = async () =>
  unwrap(await client.get(`/meals/my-offers`));

// GET /v2/showStore/{id}   (Postman: "تفاصيل متجر")
// -> { restaurant: { id, name, category_id, category_name, ... }, meals: [...] }
// category_id is the store's CURRENT category, as set in the admin dashboard.
export const fetchStore = async (id) =>
  unwrap(await client.get(`/v2/showStore/${id}`));

// GET /v2/categories              -> main categories (e.g. 41 "وجبات سريعة")
// GET /v2/categories?parent_id=41 -> its subcategories (1 شاورما, 24 برغر, 37 فروج مشوي)
// /v3/meals/add only accepts a SUBcategory id as category_id.
export const fetchCategories = async (parentId) =>
  unwrap(
    await client.get(`/v2/categories`, {
      params: { per_page: 100, ...(parentId ? { parent_id: parentId } : {}) },
    }),
  );

// POST /meals/repost-offer   (Postman: "إعادة نشر عرض")
// { meal_id, quantity, price_before, price_after, notes, start_time, end_time, description? }
export const repostOffer = async (body) =>
  unwrap(await client.post(`/meals/repost-offer`, body));

// POST /v3/meals/add — both kinds of offer: { description, category_id, price_before, price_after, notes?, … }
//   one time (Postman: "إنشاء عرض لمرة واحدة")      + quantity, start_time, end_time ("2026-12-30 17:00")
//   weekly   (Postman: "إنشاء عرض مع جدول أسبوعي") + schedule (see below)
// -> { message, meal, offer, schedule }   schedule is null for a one-time offer
export const addOffer = async (body) =>
  unwrap(await client.post(`/v3/meals/add`, body));

// ---------- Weekly schedules (Postman: "v3 - الجدولة الأسبوعية للعروض") ----------
// The store sets the days once; the server creates each day's offer one day before.
// schedule: [{ day: "monday", quantity: 3, from: "17:00", to: "18:00" }]
// A day that isn't sent has no offer.

// GET /v3/schedules?page=1&per_page=10   (Postman: "جداولي الأسبوعية")
// -> { restaurant_id, items: [...], meta: { current_page, per_page, total, last_page, has_more } }
export const fetchSchedules = async (page = 1, perPage = 10) =>
  unwrap(await client.get(`/v3/schedules`, { params: { page, per_page: perPage } }));

// The API has no "one schedule" request, so look for it in the list (50 per page is the maximum).
export const fetchSchedule = async (id) => {
  for (let page = 1; ; page += 1) {
    const body = await fetchSchedules(page, 50);
    const item = body?.items?.find((i) => String(i?.schedule?.id) === String(id));
    if (item) return item;
    if (!body?.meta?.has_more) return null;
  }
};

// POST /v3/schedules/{schedule.id}   (Postman: "تعديل جدول أسبوعي")
// { price_before, price_after, notes, schedule } — `schedule` replaces the old one completely.
export const updateSchedule = async ({ id, ...body }) =>
  unwrap(await client.post(`/v3/schedules/${id}`, body));

// POST /v3/schedules/{schedule.id}/toggle   (Postman: "إيقاف أو تشغيل جدول أسبوعي")
export const toggleSchedule = async (id) =>
  unwrap(await client.post(`/v3/schedules/${id}/toggle`));
