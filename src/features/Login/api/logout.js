import client from "@/api/client";

// POST /logout  body: {}   (Postman: "تسجيل الخروج")
// Sends the saved token (added by the axios client) so the server revokes it.
export const logoutRequest = async () => {
  const response = await client.post(`/logout`, {});
  return response.data;
};
