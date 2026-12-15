// A preview URL for a chosen image File.
//
// One URL per File, reused everywhere (store step + review). We don't revoke it in a
// React effect cleanup: in development (StrictMode) React runs cleanups an extra time,
// which revoked the URL while the <img> still used it -> broken image on the review page.
// A few small blob URLs for the files the user picked are harmless; they're freed when
// the page is closed.
const urls = new WeakMap();

export const previewUrl = (file) => {
  if (!(file instanceof File)) return null;
  if (!urls.has(file)) urls.set(file, URL.createObjectURL(file));
  return urls.get(file);
};
