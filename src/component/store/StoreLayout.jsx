import { Navigate, Outlet, useParams } from "react-router-dom";
import StoreNavbar from "./StoreNavbar";
import { getToken } from "@/utils/auth";

// Layout for the store dashboard. Only reachable when logged in.
const StoreLayout = () => {
  const { lang } = useParams();

  if (!getToken()) {
    return <Navigate to={`/${lang || "ar"}/Login`} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F4F5F4]">
      <StoreNavbar />
      <main className="max-w-[75rem] mx-auto px-4 py-6 md:py-10">
        <Outlet />
      </main>
    </div>
  );
};

export default StoreLayout;
