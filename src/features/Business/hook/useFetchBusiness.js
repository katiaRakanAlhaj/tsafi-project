import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fetchBusinessPage } from "../api/fetchBusiness";

// Returns the sections by key: { hero, introduction, benefits, how_it_works, faq }
export const useFetchBusinessPage = () => {
  const { i18n } = useTranslation();
  return useQuery({
    queryKey: ["business-page", i18n.language],
    queryFn: fetchBusinessPage,
    select: (body) =>
      Object.fromEntries((body?.data?.sections ?? []).map((section) => [section.key, section])),
  });
};
