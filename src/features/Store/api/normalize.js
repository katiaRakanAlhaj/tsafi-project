// The API responses aren't documented yet, so these read the common field
// names and turn each item into exactly what the UI needs.
// If a field shows up empty in the UI, fix its name here only.

const first = (...values) =>
  values.find((v) => v !== undefined && v !== null && v !== "");

const imageOf = (obj) => {
  if (!obj) return null;
  const img = first(obj.image, obj.image_url, obj.meal_image, obj.photo, obj.thumbnail);
  if (img) return typeof img === "string" ? img : first(img.url, img.path);
  const list = obj.images || obj.photos;
  if (Array.isArray(list) && list.length) {
    const x = list[0];
    return typeof x === "string" ? x : first(x?.url, x?.image, x?.path);
  }
  return null;
};

// ---------- Orders ----------
// GET /v2/restaurant/orders -> { message, data: [{
//   id, code: "ORD-…", total: "200.00", status: "pending" | "done" | "cancelled",
//   discount, packaging_fee, payment_method, payment_status, created_at,
//   category_id, category_name, category_image,
//   user: { name, mobile }, address: null | {…},
//   items: [{ quantity, price, total, image, meal_name, meal_description, meal_instance }] }],
//   meta: { current_page, per_page, total, last_page, has_more } }

const normalizeOrderItem = (item) => {
  const instance = item?.meal_instance || item?.mealInstance || {};
  const meal = item?.meal || instance?.meal || {};
  const quantity = Number(first(item?.quantity, item?.qty, 1));
  const price = Number(
    first(item?.price, item?.unit_price, instance?.price_after, meal?.price_after, 0),
  );
  return {
    id: first(item?.id, instance?.id),
    name: first(
      item?.meal_name, // real field: items[].meal_name
      item?.name,
      meal?.name,
      instance?.name,
      item?.description,
      meal?.description,
      instance?.description,
      instance?.category?.name,
      meal?.category?.name,
    ),
    quantity,
    price,
    total: Number(first(item?.total, item?.total_price, price * quantity)),
    // meal image, otherwise its category image — all from the response
    image:
      imageOf(item) ||
      imageOf(instance) ||
      imageOf(meal) ||
      first(
        item?.category_image,
        item?.category?.category_image,
        instance?.category?.category_image,
        meal?.category?.category_image,
        instance?.category?.image,
        meal?.category?.image,
      ) ||
      null,
  };
};

export const normalizeOrder = (o) => {
  const customer = o?.user || o?.customer || o?.client || {};
  const items = (o?.items || o?.order_items || o?.meals || o?.details || []).map(
    normalizeOrderItem,
  );
  const itemsTotal = items.reduce((sum, i) => sum + (i.total || 0), 0);
  const total = Number(first(o?.total, o?.total_price, o?.final_price, o?.amount, itemsTotal));

  return {
    id: first(o?.id, o?.order_id),
    code: first(o?.order_number, o?.order_code, o?.code, o?.reference, o?.id),
    status: String(first(o?.status, o?.order_status, "")).toLowerCase(),
    createdAt: first(o?.created_at, o?.order_time, o?.date),
    customerName: first(customer?.name, o?.customer_name, o?.user_name, ""),
    customerPhone: first(customer?.mobile, customer?.phone, o?.mobile, o?.phone, ""),
    address: first(o?.address?.address, o?.address, o?.delivery_address, customer?.address),
    paymentMethod: first(o?.payment_method, o?.payment?.method),
    subtotal: Number(first(o?.subtotal, o?.sub_total, o?.price_before_discount, itemsTotal)),
    discount: Number(first(o?.discount, o?.coupon_discount, 0)),
    packagingFee: Number(first(o?.packaging_fee, 0)),
    paymentStatus: first(o?.payment_status, o?.latest_payment?.status, ""),
    total,
    notes: first(o?.notes, ""),
    // Only images from the response: order -> first item with an image ->
    // order/store category image -> store image. null = no image in the response.
    image:
      imageOf(o) ||
      items.find((i) => i.image)?.image ||
      first(
        o?.category_image,
        o?.category?.category_image,
        o?.restaurant?.category_image,
        imageOf(o?.restaurant),
        imageOf(o?.store),
      ) ||
      null,
    items,
  };
};

// ---------- Offers ----------

// GET /meals/my-offers -> { restaurant_id, filter, items: [{
//   meal_id, instance_id, title, description, image (url | null),
//   category: { id, category_name, category_image },
//   price_before: "200.00", price_after: "150.00" | null,
//   start_time, end_time, is_active }] }
export const normalizeOffer = (offer) => {
  const priceBefore = Number(offer?.price_before) || 0;
  const priceAfter =
    offer?.price_after === null || offer?.price_after === undefined
      ? null
      : Number(offer.price_after);

  return {
    id: offer?.instance_id, // unique per offer (meal_id repeats when an offer is reposted)
    mealId: offer?.meal_id,
    name: first(offer?.title, ""),
    description: first(offer?.description, ""),
    priceBefore,
    priceAfter,
    quantity: first(offer?.quantity, offer?.remaining_quantity),
    startTime: offer?.start_time || null,
    endTime: offer?.end_time || null,
    // the offer's own image, otherwise its category image
    image: first(offer?.image, offer?.category?.category_image) || null,
    categoryId: offer?.category?.id ?? null, // the store's main category
    isActive: offer?.is_active === true,
  };
};

// GET /v3/schedules -> { restaurant_id, items: [{ meal_id, title, description, image,
//   price_before, price_after, notes, instance_id, start_time, … (null until the offer is created),
//   schedule: { id, is_active, next_offer_at, weekly_quantity, days: [{ day, quantity, from, to }] } }], meta }
export const normalizeSchedule = (item) => {
  const { priceBefore, priceAfter, name, description, image } = normalizeOffer(item);
  const s = item?.schedule || {};
  return {
    id: s.id, // the id used by edit and pause / resume
    name,
    description,
    image,
    priceBefore,
    priceAfter,
    notes: first(item?.notes, ""),
    nextOfferAt: s.next_offer_at || null, // known even before that offer is created
    isActive: s.is_active === true,
    weeklyQuantity: Number(s.weekly_quantity) || 0,
    days: (s.days || []).map((d) => ({
      day: d.day,
      quantity: Number(d.quantity) || 0,
      from: String(d.from || "").slice(0, 5),
      to: String(d.to || "").slice(0, 5),
    })),
  };
};

// ---------- Categories ----------

// /v2/categories -> { status, items: [{ id, title, title_en, image }], pagination }
export const normalizeCategories = (list, isAr = true) =>
  list.map((c) => ({
    id: c?.id,
    name: String(
      (isAr ? first(c?.title, c?.title_en) : first(c?.title_en, c?.title)) ||
        first(c?.name, ""),
    ).trim(),
    image: imageOf(c) || first(c?.icon),
  }));
