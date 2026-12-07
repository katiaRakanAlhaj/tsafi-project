import client from "@/api/client";

// POST /login
// body: { mobile, password, type, fcm_token? }
// `type` is whatever card the user chose on the login page (see ../accountTypes.js).
export const loginRequest = async ({ mobile, password, type, fcm_token }) => {
  const body = { mobile, password, type };
  if (fcm_token) body.fcm_token = fcm_token;

  const response = await client.post(`/v2/login`, body);
  return response.data;
};
