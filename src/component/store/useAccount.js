import i18next from "i18next";
import { getUser, useIsGuest, usePendingStore } from "@/utils/auth";
import { useStoreProfile } from "@/features/Store/hook/useStore";

// What to show for the account in the navbar / sidebar:
// the STORE's name and image (from showStore), falling back to the account
// name while it loads. The mobile number is only a last resort.
// Just signed up, waiting for approval: the name and image typed in the sign-up form.
// Guest ("Browse as guest"): just "Guest", no image, nothing fetched.
export const useAccount = () => {
  const guest = useIsGuest();
  const pending = usePendingStore();
  const user = getUser();
  const store = useStoreProfile(); // only fetches when logged in
  if (pending) {
    return { name: pending.name, image: pending.image, mobile: "", isGuest: true, isPending: true };
  }
  if (guest) {
    return { name: i18next.t("store.guest.name"), image: null, mobile: "", isGuest: true };
  }
  return {
    name: store.name || user?.name || "",
    image: store.image || null,
    mobile: user?.mobile || "",
    isGuest: false,
  };
};
