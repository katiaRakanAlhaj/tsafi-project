import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import i18next from "i18next";
import { toItem, toList } from "@/api/unwrap";
import { useIsLoggedIn } from "@/utils/auth";
import {
  acceptOrder,
  addOffer,
  fetchCategories,
  fetchMyOffers,
  fetchOrder,
  fetchOrders,
  fetchSchedule,
  fetchSchedules,
  fetchStore,
  repostOffer,
  toggleSchedule,
  updateSchedule,
} from "../api/storeApi";
import {
  normalizeCategories,
  normalizeOffer,
  normalizeOrder,
  normalizeSchedule,
} from "../api/normalize";

// One page of orders + the pagination info from `meta`
export const useOrders = (status, page = 1) =>
  useQuery({
    queryKey: ["store-orders", status, page],
    queryFn: () => fetchOrders(status, page),
    select: (body) => ({
      orders: toList(body).map(normalizeOrder),
      meta: {
        page: Number(body?.meta?.current_page) || page,
        lastPage: Number(body?.meta?.last_page) || 1,
        total: Number(body?.meta?.total) || 0,
        perPage: Number(body?.meta?.per_page) || 10,
      },
    }),
    placeholderData: keepPreviousData, // keep showing the old page while the next loads
    retry: 1,
  });

export const useOrder = (id) =>
  useQuery({
    queryKey: ["store-order", id],
    queryFn: () => fetchOrder(id),
    select: (body) => normalizeOrder(toItem(body)),
    enabled: !!id,
    retry: 1,
  });

export const useAcceptOrder = (options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: acceptOrder,
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ["store-orders"] });
      queryClient.invalidateQueries({ queryKey: ["store-order"] });
      options.onSuccess?.(...args);
    },
  });
};

// One request; the page splits the list by `isActive`
export const useMyOffers = () =>
  useQuery({
    queryKey: ["store-offers"],
    queryFn: fetchMyOffers,
    select: (body) => toList(body).map(normalizeOffer),
    retry: 1,
  });

// parentId empty -> main categories; parentId set -> its subcategories
export const useCategories = (parentId, { enabled = true } = {}) =>
  useQuery({
    queryKey: ["store-categories", parentId || "root", i18next.language],
    queryFn: () => fetchCategories(parentId),
    select: (body) =>
      normalizeCategories(toList(body), i18next.language?.startsWith("ar")),
    staleTime: 1000 * 60 * 30,
    enabled,
  });

export const useRepostOffer = (options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: repostOffer,
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ["store-offers"] });
      options.onSuccess?.(...args);
    },
  });
};

// ---------- Weekly schedules ----------

// One page of schedules + the pagination info from `meta`
export const useSchedules = (page = 1) =>
  useQuery({
    queryKey: ["store-schedules", "list", page],
    queryFn: () => fetchSchedules(page),
    select: (body) => ({
      schedules: toList(body).map(normalizeSchedule),
      meta: {
        page: Number(body?.meta?.current_page) || page,
        lastPage: Number(body?.meta?.last_page) || 1,
        total: Number(body?.meta?.total) || 0,
      },
    }),
    placeholderData: keepPreviousData,
    retry: 1,
  });

// One schedule, for the edit page (null -> not found)
export const useSchedule = (id) =>
  useQuery({
    queryKey: ["store-schedules", "one", id],
    queryFn: () => fetchSchedule(id),
    select: (item) => (item ? normalizeSchedule(item) : null),
    enabled: !!id,
    gcTime: 0, // always load fresh values, so the form never opens with old ones
    retry: 1,
  });

// Add / edit / pause change the offers and the schedules -> refresh both lists
const useScheduleMutation = (mutationFn, options) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ["store-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["store-offers"] });
      options.onSuccess?.(...args);
    },
  });
};

export const useAddOffer = (options = {}) => useScheduleMutation(addOffer, options); // one time or weekly
export const useUpdateSchedule = (options = {}) => useScheduleMutation(updateSchedule, options);
export const useToggleSchedule = (options = {}) => useScheduleMutation(toggleSchedule, options);

// ---------- The store's categories (nothing hard-coded) ----------
//
// 1) GET /meals/my-offers   -> restaurant_id                       (e.g. 19)
// 2) GET /v2/showStore/19   -> restaurant.category_id / _name / _image
//                              = the store's CURRENT category from the dashboard
//                              (e.g. 42 "أزهار مشكلة")
// 3) GET /v2/categories     -> main categories (cached, also used elsewhere)
//    - store category IS a main one (e.g. 41)  -> one more request for its
//      subcategories: GET /v2/categories?parent_id=41
//    - store category is a subcategory (e.g. 42) -> show it directly,
//      no more requests.
// Returns { items: [{ id, name, image }] | null, isLoading }
//   items === null -> the store's category is unknown (let the user choose).

// restaurant_id from the same cached my-offers request
const useRestaurantId = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: ["store-offers"],
    queryFn: fetchMyOffers,
    select: (body) => body?.restaurant_id ?? null,
    enabled,
    retry: 1,
  });

const useStoreInfo = (restaurantId) =>
  useQuery({
    queryKey: ["store-info", restaurantId],
    queryFn: () => fetchStore(restaurantId),
    select: (body) => {
      const r = body?.restaurant;
      return r?.category_id
        ? { id: r.category_id, name: r.category_name || "", image: r.category_image || null }
        : null;
    },
    enabled: !!restaurantId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

export const useStoreCategories = () => {
  const restaurant = useRestaurantId();
  const store = useStoreInfo(restaurant.data);
  const category = store.data; // { id, name, image } | null

  const mains = useCategories(undefined, { enabled: !!category });
  const isMain = !!category && (mains.data || []).some((c) => Number(c.id) === Number(category.id));
  const subs = useCategories(category?.id, { enabled: isMain });

  const isLoading =
    restaurant.isLoading ||
    (!!restaurant.data && store.isLoading) ||
    (!!category && mains.isLoading) ||
    (isMain && subs.isLoading);

  if (isLoading) return { items: null, isLoading: true };
  if (!category) return { items: null, isLoading: false };
  return { items: isMain ? subs.data || [] : [category], isLoading: false };
};


// ---------- The logged-in store's name + image (navbar "Welcome", sidebar…) ----------
// GET /meals/my-offers -> restaurant_id, then GET /v2/showStore/{id} -> restaurant.name / image.
// The account's own name is often just the mobile number, so the store's details read better.
// Returns { name, image } — null values while loading (callers fall back to the account name).
export const useStoreProfile = () => {
  const loggedIn = useIsLoggedIn();
  const restaurant = useRestaurantId({ enabled: loggedIn });
  const store = useQuery({
    queryKey: ["store-info", restaurant.data],
    queryFn: () => fetchStore(restaurant.data),
    select: (body) => ({
      name: body?.restaurant?.name || null,
      image: body?.restaurant?.image || null,
    }),
    enabled: loggedIn && !!restaurant.data,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
  return store.data || { name: null, image: null };
};
