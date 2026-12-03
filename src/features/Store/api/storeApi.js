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
// `code` is the pickup code the customer shows at the store.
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
// /v2/meals/add only accepts a SUBcategory id as category_id.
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

// POST /v2/meals/add   (Postman: "إضافة وجبة وصور للمتجر")
// { description, category_id, quantity, price_before, price_after, start_time, end_time, notes? }
export const addOffer = async (body) =>
  unwrap(await client.post(`/v2/meals/add`, body));
