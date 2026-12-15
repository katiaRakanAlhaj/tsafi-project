import { getUser } from "@/utils/auth";
import { useStoreProfile } from "@/features/Store/hook/useStore";

// What to show for the logged-in account in the navbar / sidebar:
// the STORE's name and image (from showStore), falling back to the account
// name while it loads. The mobile number is only a last resort.
export const useAccount = () => {
  const user = getUser();
  const store = useStoreProfile();
  return {
    name: store.name || user?.name || "",
    image: store.image || null,
    mobile: user?.mobile || "",
  };
};
