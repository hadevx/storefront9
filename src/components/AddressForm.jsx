import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

import { provinces } from "../data/addresses";
import {
  useCreateAddressMutation,
  useGetAddressQuery,
  useUpdateAddressMutation,
} from "../redux/queries/userApi";
import Spinner from "./Spinner";

const FIELDS = [
  { key: "block", label: "Block" },
  { key: "street", label: "Street" },
  { key: "house", label: "House / Building" },
];

/**
 * Create-or-update form for the single shipping address the backend stores per
 * customer. Used inline at checkout and on the profile page, so a customer
 * never has to leave the flow to fix a typo in their address.
 */
export default function AddressForm({ address, onSaved, onCancel, compact = false }) {
  const userInfo = useSelector((state) => state.auth.userInfo);
  const { refetch } = useGetAddressQuery(userInfo?._id, { skip: !userInfo?._id });

  const [createAddress, { isLoading: creating }] = useCreateAddressMutation();
  const [updateAddress, { isLoading: updating }] = useUpdateAddressMutation();

  const [form, setForm] = useState({
    governorate: address?.governorate || "",
    city: address?.city || "",
    block: address?.block || "",
    street: address?.street || "",
    house: address?.house || "",
  });

  const cities = useMemo(
    () => provinces.find((province) => province.name === form.governorate)?.cities || [],
    [form.governorate],
  );

  const isValid = Object.values(form).every((value) => String(value).trim().length > 0);
  const isSaving = creating || updating;

  const set = (key) => (event) => {
    const { value } = event.target;
    // Changing governorate invalidates the city — leaving the old one selected
    // would submit a city that does not exist in the new governorate.
    setForm((current) =>
      key === "governorate" ? { ...current, governorate: value, city: "" } : { ...current, [key]: value },
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!isValid) {
      toast.error("Please complete every field");
      return;
    }

    try {
      if (address) await updateAddress(form).unwrap();
      else await createAddress(form).unwrap();

      await refetch();
      toast.success(address ? "Address updated" : "Address saved");
      onSaved?.();
    } catch (error) {
      toast.error(error?.data?.message || "We could not save that address");
    }
  };

  return (
    <form onSubmit={submit} className={compact ? "" : "max-w-2xl"}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="governorate" className="field-label">
            Governorate
          </label>
          <select
            id="governorate"
            value={form.governorate}
            onChange={set("governorate")}
            className="field"
          >
            <option value="">Select a governorate</option>
            {provinces.map((province) => (
              <option key={province.name} value={province.name}>
                {province.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="city" className="field-label">
            City / Area
          </label>
          <select
            id="city"
            value={form.city}
            onChange={set("city")}
            disabled={cities.length === 0}
            className="field disabled:opacity-50"
          >
            <option value="">{cities.length ? "Select an area" : "Pick a governorate first"}</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {FIELDS.map((field) => (
          <div key={field.key} className={field.key === "house" ? "sm:col-span-2" : ""}>
            <label htmlFor={field.key} className="field-label">
              {field.label}
            </label>
            <input
              id={field.key}
              value={form[field.key]}
              onChange={set(field.key)}
              placeholder={field.label}
              className="field"
            />
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={isSaving || !isValid} className="btn btn-primary">
          <span className="flex items-center gap-2">
            {isSaving ? <Spinner className="h-4 w-4" /> : null}
            {address ? "Update address" : "Save address"}
          </span>
        </button>
        {onCancel ? (
          <button type="button" onClick={onCancel} disabled={isSaving} className="btn btn-ghost">
            <span>Cancel</span>
          </button>
        ) : null}
      </div>
    </form>
  );
}
