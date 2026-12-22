import { ClipboardList, FileText, LayoutDashboard, PlusCircle, ShieldCheck, Tag } from "lucide-react";

// Store dashboard pages — used by the sidebar and the "Welcome" user menu.
// `path` is relative to /:lang
export const STORE_LINKS = [
  { key: "orders", path: "Store/Orders", icon: ClipboardList },
  { key: "offers", path: "Store/Offers", icon: Tag, end: true },
  { key: "add_offer", path: "Store/Offers/New", icon: PlusCircle },
];

// Privacy policy / Terms (text from GET /v2/legal-content)
export const LEGAL_LINKS = [
  { key: "privacy", path: "Store/Privacy", icon: ShieldCheck },
  { key: "terms", path: "Store/Terms", icon: FileText },
];

export const DASHBOARD_LINK = { key: "dashboard", path: "Store/Orders", icon: LayoutDashboard };

// Guest: the dashboard opens on the Privacy policy (store pages need a token)
export const GUEST_DASHBOARD_LINK = { ...DASHBOARD_LINK, path: "Store/Privacy" };
