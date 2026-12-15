import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import toast from "react-hot-toast";
import i18next from "i18next";

const t = (key) => i18next.t(`storeSignup.location.${key}`);

// Teal pin like the app (avoids Leaflet's default image paths, which break with bundlers)
const pinIcon = L.divIcon({
  className: "",
  iconSize: [36, 48],
  iconAnchor: [18, 46],
  html: `<svg width="36" height="48" viewBox="0 0 36 48" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 2C9.7 2 3 8.6 3 16.8 3 28 18 44 18 44s15-16 15-27.2C33 8.6 26.3 2 18 2z" fill="#0c6766"/>
    <circle cx="18" cy="17" r="6" fill="#fff"/></svg>`,
});

// Fly the map when the target changes (city chosen / current location)
const FlyTo = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], target.zoom ?? map.getZoom(), { duration: 0.8 });
  }, [target, map]);
  return null;
};

const ClickToPick = ({ onPick }) => {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
};

/**
 * Map to choose the store's location.
 * value = { lat, lng } (numbers or ""), onChange(lat, lng).
 * focus = { lat, lng, zoom } to move the view (e.g. the chosen city).
 */
const LocationMap = ({ value, onChange, focus, hasError }) => {
  const [target, setTarget] = useState(null);
  const [locating, setLocating] = useState(false);
  const has = value?.lat !== "" && value?.lng !== "" && value?.lat != null && value?.lng != null;
  const position = has ? [Number(value.lat), Number(value.lng)] : null;

  // Start view: the chosen point, else a wide view until the city / GPS moves it
  const start = useMemo(() => (position ? { center: position, zoom: 15 } : { center: [20, 20], zoom: 2 }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (lat, lng) => onChange(Number(lat.toFixed(7)), Number(lng.toFixed(7)));

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error(t("gps_unsupported"));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        pick(coords.latitude, coords.longitude);
        setTarget({ lat: coords.latitude, lng: coords.longitude, zoom: 17 });
      },
      () => {
        setLocating(false);
        toast.error(t("gps_denied"));
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div
      dir="ltr"
      className={`relative h-64 md:h-72 rounded-2xl overflow-hidden border-2 ${
        hasError ? "border-red-400" : "border-[#1F2A37]/80"
      }`}
    >
      <MapContainer center={start.center} zoom={start.zoom} scrollWheelZoom className="h-full w-full z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPick onPick={pick} />
        <FlyTo target={focus} />
        <FlyTo target={target} />
        {position && (
          <Marker
            position={position}
            icon={pinIcon}
            draggable
            eventHandlers={{ dragend: (e) => pick(e.target.getLatLng().lat, e.target.getLatLng().lng) }}
          />
        )}
      </MapContainer>

      <button
        type="button"
        onClick={useMyLocation}
        disabled={locating}
        className="absolute bottom-4 left-4 z-[400] inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white text-sm font-semibold text-[#1F2A37] shadow-md hover:bg-[#F4F5F4] cursor-pointer disabled:opacity-60"
        dir={i18next.language?.startsWith("ar") ? "rtl" : "ltr"}
      >
        <LocateFixed size={17} className={`text-primary ${locating ? "animate-spin" : ""}`} />
        {t("my_location")}
      </button>

      {!position && (
        <p
          className="absolute top-3 inset-x-3 z-[400] text-center text-xs bg-white/90 rounded-full py-1.5 px-3 text-[#374151]"
          dir={i18next.language?.startsWith("ar") ? "rtl" : "ltr"}
        >
          {t("tap_map")}
        </p>
      )}
    </div>
  );
};

export default LocationMap;
