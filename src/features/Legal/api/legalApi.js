import client from "@/api/client";

// GET /v2/legal-content   (Postman: "من نحن,سياسة الخصوصية,الشروط والاحكام")
// The language comes from the Accept-Language header (added by the client).
// -> { locale, data: { terms, privacy_policy, about, commission } }
// The texts are edited by the admin: Settings › App content.
export const fetchLegalContent = async () => {
  const res = await client.get(`/v2/legal-content`);
  return res.data?.data ?? {};
};
