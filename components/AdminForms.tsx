"use client";

import { useActionState } from "react";
import type { Car } from "@prisma/client";
import { deleteCar, saveCar, updateEnquiry } from "@/app/admin/actions";

const transmissions = ["AUTOMATIC", "MANUAL", "CVT"];
const fuels = ["PETROL", "DIESEL", "HYBRID", "ELECTRIC", "CNG"];
const carStatuses = ["AVAILABLE", "RESERVED", "SOLD"];
const enquiryStatuses = ["PENDING", "CONTACTED", "COMPLETED", "CANCELLED"];

export function CarForm({ car, categories }: { car?: Car; categories: { id: string; name: string }[] }) {
  const [error, action, pending] = useActionState(saveCar.bind(null, car?.id ?? null), "");
  const fields = [
    { name: "title", label: "Title", value: car?.title, limit: 120 },
    { name: "make", label: "Make", value: car?.make, limit: 60 },
    { name: "model", label: "Model", value: car?.model, limit: 60 },
    { name: "year", label: "Year", value: car?.year, min: 1886 },
    { name: "price", label: "Price (PKR)", value: car?.price, min: 1 },
    { name: "mileage", label: "Mileage (km)", value: car?.mileage, min: 0 },
    { name: "location", label: "Location", value: car?.location, limit: 120, optional: true },
    { name: "imageUrl", label: "Unsplash image URL", value: car?.imageUrl, limit: 1000, optional: true },
  ];
  return (
    <form action={action} className="card mt-5 grid gap-4 p-6 sm:grid-cols-2">
      {fields.map(({ name, label, value, limit, min, optional }) => (
        <label key={name} className="label">{label}
          <input className="field mt-1" name={name} defaultValue={value ?? ""} type={min !== undefined ? "number" : name === "imageUrl" ? "url" : "text"} min={min} maxLength={limit} required={!optional} />
        </label>
      ))}
      {[
        { name: "transmission", label: "Transmission", value: car?.transmission, options: transmissions },
        { name: "fuelType", label: "Fuel", value: car?.fuelType, options: fuels },
        { name: "status", label: "Status", value: car?.status, options: carStatuses },
      ].map(({ name, label, value, options }) => (
        <label key={name} className="label">{label}
          <select name={name} className="field mt-1" defaultValue={value}>{options.map((option) => <option key={option}>{option}</option>)}</select>
        </label>
      ))}
      <label className="label">Category
        <select name="categoryId" className="field mt-1" defaultValue={car?.categoryId ?? ""}>
          <option value="">Uncategorised</option>
          {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="label sm:col-span-2">Description<textarea name="description" className="field mt-1" rows={5} required maxLength={4000} defaultValue={car?.description} /></label>
      <label className="sm:col-span-2"><input type="checkbox" name="isFeatured" defaultChecked={car?.isFeatured} /> Feature on homepage</label>
      {error && <p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
      <button className="primary-button" disabled={pending}>{pending ? "Saving…" : "Save car"}</button>
    </form>
  );
}

export function DeleteCarForm({ id }: { id: string }) {
  const [error, action, pending] = useActionState(deleteCar.bind(null, id), "");
  return (
    <form action={action} className="mt-5" onSubmit={(event) => {
      if (!window.confirm("Delete this car listing?")) event.preventDefault();
    }}>
      <button className="secondary-button" disabled={pending}>Delete car</button>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
    </form>
  );
}

export function EnquiryStatusForm({ id, status }: { id: string; status: string }) {
  const [message, action, pending] = useActionState(updateEnquiry.bind(null, id), "");
  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-2">
      <select name="status" aria-label="Enquiry status" defaultValue={status} className="field max-w-48">
        {enquiryStatuses.map((option) => <option key={option}>{option}</option>)}
      </select>
      <button className="secondary-button" disabled={pending}>Update status</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
