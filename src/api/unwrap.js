// Responses look like { status, message, data? }.
// Some endpoints return HTTP 200 with an error `status` in the body,
// so treat that as an error too (shaped like an axios error).
export const unwrap = (response) => {
  const body = response?.data;
  const status = Number(body?.status);
  if (Number.isFinite(status) && status >= 400) {
    const error = new Error(body?.message || "Request failed");
    error.response = { status, data: body };
    throw error;
  }
  return body;
};

// Get the list out of [..], { data: [..] } or a paginated { data: { data: [..] } }
export const toList = (body) => {
  const d = body?.data ?? body;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.orders)) return d.orders;
  return [];
};

// Get a single object out of { data: {..} } or {..}
export const toItem = (body) => {
  const d = body?.data ?? body;
  return d?.order ?? d?.data ?? d;
};

// Readable error message from an axios error
export const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  (error?.response?.data?.errors &&
    Object.values(error.response.data.errors).flat()[0]) ||
  fallback;
