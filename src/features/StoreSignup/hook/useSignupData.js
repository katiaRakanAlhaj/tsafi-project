import { useQuery } from "@tanstack/react-query";
import i18next from "i18next";
import { toList } from "@/api/unwrap";
import { fetchCountries, fetchGovernorates } from "../api/signupApi";

export const useCountries = () =>
  useQuery({
    queryKey: ["countries", i18next.language],
    queryFn: fetchCountries,
    select: (body) => toList(body).map((c) => ({ id: c.id, name: c.name, code: c.code })),
    staleTime: 1000 * 60 * 60,
  });

export const useGovernorates = (countryId) =>
  useQuery({
    queryKey: ["governorates", countryId, i18next.language],
    queryFn: () => fetchGovernorates(countryId),
    select: (body) => toList(body).map((g) => ({ id: g.id, name: g.name })),
    enabled: !!countryId,
    staleTime: 1000 * 60 * 60,
  });

// OpenStreetMap (Nominatim) — free, no key. Used only to move the map to the
// chosen city and to suggest an address for the dropped pin.
const NOMINATIM = "https://nominatim.openstreetmap.org";

// It's a free public service and can be slow: give up after 5 s (the user just types it).
const getJson = async (url) => {
  const res = await fetch(url, {
    headers: { "Accept-Language": i18next.language || "ar" },
    signal: AbortSignal.timeout(5000),
  });
  return res.json();
};

export const geocodePlace = async (query) => {
  const [hit] = await getJson(`${NOMINATIM}/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
  return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
};

export const reverseGeocode = async (lat, lng) => {
  const data = await getJson(`${NOMINATIM}/reverse?format=json&zoom=18&lat=${lat}&lon=${lng}`);
  return data?.display_name || "";
};
