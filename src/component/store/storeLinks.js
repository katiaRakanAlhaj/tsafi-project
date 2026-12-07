import { ClipboardList, LayoutDashboard, PlusCircle, Tag } from "lucide-react";

// Store dashboard pages — used by the sidebar and the "Welcome" user menu.
// `path` is relative to /:lang
export const STORE_LINKS = [
  { key: "orders", path: "Store/Orders", icon: ClipboardList },
  { key: "offers", path: "Store/Offers", icon: Tag, end: true },
  { key: "add_offer", path: "Store/Offers/New", icon: PlusCircle },
];

export const DASHBOARD_LINK = { key: "dashboard", path: "Store/Orders", icon: LayoutDashboard };
