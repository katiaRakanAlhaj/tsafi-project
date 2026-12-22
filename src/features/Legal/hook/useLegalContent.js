import { useQuery } from "@tanstack/react-query";
import i18next from "i18next";
import { fetchLegalContent } from "../api/legalApi";

// All legal texts in the current language (one request for every page).
export const useLegalContent = () =>
  useQuery({
    queryKey: ["legal-content", i18next.language],
    queryFn: fetchLegalContent,
    staleTime: 10 * 60 * 1000,
  });
