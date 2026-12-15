import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import i18next from "i18next";
import { ChevronDown } from "lucide-react";
import PrimaryButton from "@/component/ux/primaryButton";
import { Field, StepHeader } from "./ui";
import { fieldClass } from "./fieldClass";
import LocationMap from "./locationMap";
import { geocodePlace, reverseGeocode, useCountries, useGovernorates } from "../hook/useSignupData";

const t = (key) => i18next.t(`storeSignup.${key}`);

const selectClass = (hasError) => `${fieldClass(hasError)} appearance-none cursor-pointer pe-10`;

// Step 2 of 4 — "الموقع": country, governorate (from the API), map pin, address, landmark
const StepLocation = ({ onNext, onBack }) => {
  const { register, watch, setValue, getValues, formState: { errors } } = useFormContext();
  const countryId = watch("country_id");
  const governorateId = watch("governorate_id");
  const lat = watch("lat");
  const lng = watch("lng");

  const countries = useCountries();
  const governorates = useGovernorates(countryId);
  const [focus, setFocus] = useState(null);

  // Only one country (today: Syria) -> choose it for the user
  useEffect(() => {
    const list = countries.data || [];
    if (list.length === 1 && !getValues("country_id")) {
      setValue("country_id", String(list[0].id), { shouldValidate: false });
    }
  }, [countries.data, getValues, setValue]);

  const countryName = (countries.data || []).find((c) => String(c.id) === String(countryId))?.name;

  // Chose a city -> move the map there
  const onGovernorateChange = async (e) => {
    const id = e.target.value;
    setValue("governorate_id", id, { shouldValidate: true });
    const name = (governorates.data || []).find((g) => String(g.id) === String(id))?.name;
    if (!name) return;
    try {
      const spot = await geocodePlace([name, countryName].filter(Boolean).join(", "));
      if (spot) setFocus({ ...spot, zoom: 12 });
    } catch {
      /* the user can still pick on the map */
    }
  };

  // Pin dropped -> save it, and suggest the address if it's still empty
  const onPick = async (pickedLat, pickedLng) => {
    setValue("lat", pickedLat, { shouldValidate: true });
    setValue("lng", pickedLng, { shouldValidate: true });
    if (getValues("address")) return;
    try {
      const address = await reverseGeocode(pickedLat, pickedLng);
      if (address && !getValues("address")) setValue("address", address, { shouldValidate: true });
    } catch {
      /* the user types it */
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <StepHeader title={t("location.title")} step={2} onBack={onBack} />

      <Field id="country_id" label={t("location.country")} error={errors.country_id?.message}>
        <div className="relative">
          <select
            id="country_id"
            className={selectClass(!!errors.country_id)}
            {...register("country_id", {
              onChange: () => setValue("governorate_id", ""),
            })}
          >
            <option value="">{countries.isLoading ? t("loading") : t("location.choose_country")}</option>
            {(countries.data || []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[#6B7280]" />
        </div>
      </Field>

      <Field id="governorate_id" label={t("location.governorate")} error={errors.governorate_id?.message}>
        <div className="relative">
          <select
            id="governorate_id"
            disabled={!countryId}
            value={governorateId}
            onChange={onGovernorateChange}
            className={`${selectClass(!!errors.governorate_id)} disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            <option value="">
              {governorates.isLoading ? t("loading") : t("location.choose_governorate")}
            </option>
            {(governorates.data || []).map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[#6B7280]" />
        </div>
      </Field>

      <Field label={t("location.pin")} error={errors.lat?.message || errors.lng?.message}>
        <LocationMap value={{ lat, lng }} onChange={onPick} focus={focus} hasError={!!(errors.lat || errors.lng)} />
      </Field>

      <Field id="address" label={t("location.address")} error={errors.address?.message}>
        <input
          id="address"
          placeholder={t("location.address_placeholder")}
          className={fieldClass(!!errors.address)}
          {...register("address")}
        />
      </Field>

      <Field id="landmark" label={t("location.landmark")} optional error={errors.landmark?.message}>
        <input
          id="landmark"
          placeholder={t("location.landmark_placeholder")}
          className={fieldClass(!!errors.landmark)}
          {...register("landmark")}
        />
      </Field>

      <PrimaryButton type="submit" className="w-full mt-3 !h-14 !rounded-2xl">
        {i18next.t("signUp.next")}
      </PrimaryButton>
    </form>
  );
};

export default StepLocation;
