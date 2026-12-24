import client from "@/api/client";

// GET /v2/website/business -> { status, message, data: { sections: [
//   { key: "hero" | "introduction", title, description, image },
//   { key: "benefits" | "how_it_works" | "faq", title, description, items: [{ title, description, image }] } ] } }
// Edited in the admin dashboard (website-business-content), in Arabic and English.
export const fetchBusinessPage = async () => {
  const response = await client.get(`/v2/website/business`);
  return response.data;
};
