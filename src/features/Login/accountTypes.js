import { Store, UserRound } from "lucide-react";

// The ONLY place the login `type` values live.
// /login accepts exactly these two (checked against the server — no API lists them):
//   "restaurant" = any store (restaurant, flowers, bakery, ...)
//   "client"     = customer
// Every card here shows on the login page; the chosen card's `value` is sent as `type`.
// To hide a card, comment it out here — nothing else needs to change.
export const ACCOUNT_TYPES = [
  // { value: "client", icon: UserRound, title: "login.type_client", desc: "login.type_client_desc" },
  { value: "restaurant", icon: Store, title: "login.type_store", desc: "login.type_store_desc" },
];

export const ACCOUNT_TYPE_VALUES = ACCOUNT_TYPES.map((t) => t.value);

// Keep the import used even while the client card is commented out
export const ACCOUNT_TYPE_ICONS = { Store, UserRound };
