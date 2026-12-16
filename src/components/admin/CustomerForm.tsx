"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import {
  createCustomerWithCardAction,
  updateCustomerWithCardAction,
} from "@/app/admin/(protected)/customers/actions";
import {
  BUSINESS_CATEGORIES,
  PG_DAYS,
  slugify,
  TEMPLATE_KEYS,
  THEME_COLORS,
  type CustomerWithCardInput,
} from "@/lib/validation/customer";
import type {
  CardProfileData,
  CardStatus,
  CardThemeColor,
  PgRoomTypeItem,
  PgWeeklyMenuItem,
  ShopProductItem,
  TemplateKey,
} from "@/types/database";

interface CustomerFormProps {
  mode: "create" | "edit";
  customerId?: string;
  cardId?: string;
  initialValues?: {
    customer_name: string;
    business_name: string;
    phone: string;
    email: string;
    business_category: string;
    slug: string;
    template_key: TemplateKey;
    status: CardStatus;
    profile_data: CardProfileData;
  };
}

const COMMON_PG_FACILITIES = [
  "Wi-Fi",
  "Food / Meals",
  "Laundry",
  "Parking",
  "Housekeeping",
  "24/7 Security",
  "Power Backup",
];

const inputClass =
  "block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-50";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export function CustomerForm({
  mode,
  customerId,
  cardId,
  initialValues,
}: CustomerFormProps) {
  const pd = initialValues?.profile_data ?? {};

  const [customerName, setCustomerName] = useState(
    initialValues?.customer_name ?? ""
  );
  const [phone, setPhone] = useState(initialValues?.phone ?? "");
  const [email, setEmail] = useState(initialValues?.email ?? "");

  const [businessName, setBusinessName] = useState(
    initialValues?.business_name ?? ""
  );
  const [businessCategory, setBusinessCategory] = useState(
    initialValues?.business_category ?? "shop"
  );
  const [ownerName, setOwnerName] = useState(pd.owner_name ?? "");
  const [tagline, setTagline] = useState(pd.tagline ?? "");
  const [description, setDescription] = useState(pd.description ?? "");
  const [openingHours, setOpeningHours] = useState(pd.opening_hours ?? "");

  const [publicPhone, setPublicPhone] = useState(pd.public_phone ?? "");
  const [whatsapp, setWhatsapp] = useState(pd.whatsapp ?? "");
  const [publicEmail, setPublicEmail] = useState(pd.public_email ?? "");
  const [website, setWebsite] = useState(pd.website ?? "");
  const [address, setAddress] = useState(pd.address ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    pd.google_maps_url ?? ""
  );

  const [instagramUrl, setInstagramUrl] = useState(pd.instagram_url ?? "");
  const [facebookUrl, setFacebookUrl] = useState(pd.facebook_url ?? "");

  // Shop fields
  const [products, setProducts] = useState<ShopProductItem[]>(
    pd.products ?? []
  );
  const [servicesText, setServicesText] = useState(
    (pd.services ?? []).join(", ")
  );

  // PG fields
  const [facilities, setFacilities] = useState<string[]>(pd.facilities ?? []);
  const [customFacilitiesText, setCustomFacilitiesText] = useState(
    (pd.facilities ?? [])
      .filter((f) => !COMMON_PG_FACILITIES.includes(f))
      .join(", ")
  );
  const [roomTypes, setRoomTypes] = useState<PgRoomTypeItem[]>(
    pd.room_types ?? []
  );
  const [weeklyMenu, setWeeklyMenu] = useState<PgWeeklyMenuItem[]>(() =>
    PG_DAYS.map((day) => {
      const existing = (pd.weekly_menu ?? []).find(
        (m) => m.day.toLowerCase() === day.toLowerCase()
      );
      return {
        day,
        breakfast: existing?.breakfast ?? "",
        lunch: existing?.lunch ?? "",
        dinner: existing?.dinner ?? "",
      };
    })
  );
  const [accommodationDetails, setAccommodationDetails] = useState(
    pd.accommodation_details ?? ""
  );
  const [rules, setRules] = useState(pd.rules ?? "");

  // Parking / Vehicle QR fields
  const [vehicleNumber, setVehicleNumber] = useState(pd.vehicle_number ?? "");
  const [vehicleModel, setVehicleModel] = useState(pd.vehicle_model ?? "");
  const [emergencyPhone, setEmergencyPhone] = useState(
    pd.emergency_phone ?? ""
  );
  const [parkingNote, setParkingNote] = useState(pd.parking_note ?? "");

  // Card setup
  const [slug, setSlug] = useState(initialValues?.slug ?? "");
  const [slugEditedManually, setSlugEditedManually] = useState(
    mode === "edit"
  );
  const [templateKey, setTemplateKey] = useState<TemplateKey>(
    initialValues?.template_key ?? "shop"
  );
  const [themeColor, setThemeColor] = useState<CardThemeColor>(
    pd.theme_color ?? "default"
  );
  const [status, setStatus] = useState<CardStatus>(
    initialValues?.status ?? "draft"
  );

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function handleBusinessNameChange(value: string) {
    setBusinessName(value);
    if (!slugEditedManually) {
      setSlug(slugify(value));
    }
  }

  function handleCategoryChange(nextCategory: string) {
    setBusinessCategory(nextCategory);
    if (mode === "create") {
      if (
        nextCategory === "shop" ||
        nextCategory === "pg" ||
        nextCategory === "parking"
      ) {
        setTemplateKey(nextCategory);
      } else {
        setTemplateKey("professional");
      }
    }
  }

  function toggleFacility(facility: string) {
    setFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsedServices = servicesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedCustomFacilities = customFacilitiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const selectedCommonFacilities = facilities.filter((f) =>
      COMMON_PG_FACILITIES.includes(f)
    );
    const mergedFacilities = Array.from(
      new Set([...selectedCommonFacilities, ...parsedCustomFacilities])
    );

    const cleanProducts = products
      .filter((p) => p.name.trim().length > 0)
      .map((p) => ({
        name: p.name.trim(),
        category: p.category?.trim() || undefined,
        description: p.description?.trim() || undefined,
        price: p.price?.trim() || undefined,
      }));

    const cleanRoomTypes = roomTypes
      .filter((r) => r.type.trim().length > 0)
      .map((r) => ({
        type: r.type.trim(),
        details: r.details?.trim() || undefined,
      }));

    const payload: CustomerWithCardInput = {
      customer_name: customerName,
      business_name: businessName,
      phone,
      email,
      business_category: businessCategory,
      slug,
      template_key: templateKey,
      theme_color: themeColor,
      status,
      owner_name: ownerName,
      tagline,
      description,
      opening_hours: openingHours,
      public_phone: publicPhone,
      whatsapp,
      public_email: publicEmail,
      website,
      address,
      google_maps_url: googleMapsUrl,
      instagram_url: instagramUrl,
      facebook_url: facebookUrl,
      products: cleanProducts,
      services: parsedServices,
      facilities: mergedFacilities,
      room_types: cleanRoomTypes,
      weekly_menu: weeklyMenu
        .filter(
          (m) =>
            (m.breakfast ?? "").trim() ||
            (m.lunch ?? "").trim() ||
            (m.dinner ?? "").trim()
        )
        .map((m) => ({
          day: m.day,
          breakfast: m.breakfast?.trim() || undefined,
          lunch: m.lunch?.trim() || undefined,
          dinner: m.dinner?.trim() || undefined,
        })),
      accommodation_details: accommodationDetails,
      rules,
      vehicle_number: vehicleNumber,
      vehicle_model: vehicleModel,
      emergency_phone: emergencyPhone,
      parking_note: parkingNote,
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createCustomerWithCardAction(payload)
          : await updateCustomerWithCardAction(
              customerId ?? "",
              cardId ?? "",
              payload
            );

      if (result?.error) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Back to customers"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {mode === "create" ? "Add Customer" : "Edit Customer"}
            </h1>
            <p className="text-xs text-slate-500">
              {mode === "create"
                ? "Create a private customer record and their digital visiting card."
                : "Update customer details and digital visiting card profile."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/customers"
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "create" ? "Save Customer" : "Update Customer"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Basic Information (Private Customer Record) */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          1. Basic Information (Internal Customer Record)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Stored privately for Syncura administration; not exposed publicly
          unless entered in Public Contact below.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="customer_name" className={labelClass}>
              Customer Name *
            </label>
            <input
              id="customer_name"
              type="text"
              required
              disabled={isPending}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ramesh Patel"
              className={inputClass}
            />
            {fieldErrors.customer_name && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.customer_name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Contact Phone
            </label>
            <input
              id="phone"
              type="tel"
              disabled={isPending}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210 (optional)"
              className={inputClass}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Customer Email
            </label>
            <input
              id="email"
              type="email"
              disabled={isPending}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@example.com"
              className={inputClass}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
            )}
          </div>
        </div>
      </section>

      {/* 2. Business Information */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          2. Business Information
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="business_name" className={labelClass}>
              Business / Property Name *
            </label>
            <input
              id="business_name"
              type="text"
              required
              disabled={isPending}
              value={businessName}
              onChange={(e) => handleBusinessNameChange(e.target.value)}
              placeholder="Patel Electronics"
              className={inputClass}
            />
            {fieldErrors.business_name && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.business_name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="business_category" className={labelClass}>
              Business Category *
            </label>
            <select
              id="business_category"
              disabled={isPending}
              value={businessCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className={inputClass}
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="owner_name" className={labelClass}>
              Owner / Manager Display Name
            </label>
            <input
              id="owner_name"
              type="text"
              disabled={isPending}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Shown on the digital card"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="opening_hours" className={labelClass}>
              Opening Hours
            </label>
            <input
              id="opening_hours"
              type="text"
              disabled={isPending}
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="Mon–Sat: 9:30 AM – 8:30 PM"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="tagline" className={labelClass}>
              Short Tagline
            </label>
            <input
              id="tagline"
              type="text"
              disabled={isPending}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Authorized Home Appliances & Repair"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className={labelClass}>
              Business / Property Description
            </label>
            <textarea
              id="description"
              rows={3}
              disabled={isPending}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of the business, products, or accommodation."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 3. Public Contact & Location */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          3. Public Contact & Location
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Only filled fields will appear on the public digital card.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="public_phone" className={labelClass}>
              Public Call Number
            </label>
            <input
              id="public_phone"
              type="tel"
              disabled={isPending}
              value={publicPhone}
              onChange={(e) => setPublicPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="whatsapp" className={labelClass}>
              WhatsApp Number
            </label>
            <input
              id="whatsapp"
              type="tel"
              disabled={isPending}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="public_email" className={labelClass}>
              Public Email
            </label>
            <input
              id="public_email"
              type="email"
              disabled={isPending}
              value={publicEmail}
              onChange={(e) => setPublicEmail(e.target.value)}
              placeholder="contact@business.com"
              className={inputClass}
            />
            {fieldErrors.public_email && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.public_email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="website" className={labelClass}>
              Website URL
            </label>
            <input
              id="website"
              type="url"
              disabled={isPending}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className={inputClass}
            />
            {fieldErrors.website && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.website}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className={labelClass}>
              Full Address
            </label>
            <textarea
              id="address"
              rows={2}
              disabled={isPending}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop 12, Ground Floor, Main Market Road..."
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="google_maps_url" className={labelClass}>
              Google Maps Link
            </label>
            <input
              id="google_maps_url"
              type="url"
              disabled={isPending}
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/?q=..."
              className={inputClass}
            />
            {fieldErrors.google_maps_url && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.google_maps_url}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. Dynamic Business Category Details */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          4. Category-Specific Details
        </h2>

        {businessCategory === "shop" && (
          <div className="mt-4 space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-slate-800">
                    Products / Showcase Items
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add key products or categories to display on the shop card.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setProducts((prev) => [
                      ...prev,
                      { name: "", category: "", description: "", price: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Product
                </button>
              </div>

              {products.length > 0 && (
                <div className="mt-3 space-y-3">
                  {products.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          placeholder="Product name *"
                          value={item.name}
                          onChange={(e) => {
                            const next = [...products];
                            next[idx] = { ...item, name: e.target.value };
                            setProducts(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          placeholder="Category"
                          value={item.category ?? ""}
                          onChange={(e) => {
                            const next = [...products];
                            next[idx] = { ...item, category: e.target.value };
                            setProducts(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          placeholder="Price (optional)"
                          value={item.price ?? ""}
                          onChange={(e) => {
                            const next = [...products];
                            next[idx] = { ...item, price: e.target.value };
                            setProducts(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          placeholder="Short description"
                          value={item.description ?? ""}
                          onChange={(e) => {
                            const next = [...products];
                            next[idx] = {
                              ...item,
                              description: e.target.value,
                            };
                            setProducts(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="flex items-center justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            setProducts((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-200 hover:text-red-600"
                          aria-label="Remove product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="services" className={labelClass}>
                Services (Optional, comma-separated)
              </label>
              <input
                id="services"
                type="text"
                disabled={isPending}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder="Home Delivery, Installation, Repair"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {businessCategory === "pg" && (
          <div className="mt-4 space-y-5">
            <div>
              <p className={labelClass}>Available Facilities</p>
              <div className="flex flex-wrap gap-2">
                {COMMON_PG_FACILITIES.map((facility) => {
                  const checked = facilities.includes(facility);
                  return (
                    <button
                      key={facility}
                      type="button"
                      onClick={() => toggleFacility(facility)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        checked
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {facility}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3">
                <label htmlFor="custom_facilities" className={labelClass}>
                  Additional Facilities (comma-separated)
                </label>
                <input
                  id="custom_facilities"
                  type="text"
                  disabled={isPending}
                  value={customFacilitiesText}
                  onChange={(e) => setCustomFacilitiesText(e.target.value)}
                  placeholder="RO Drinking Water, Study Table, AC Rooms"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-slate-800">
                    Room Types
                  </h3>
                  <p className="text-xs text-slate-500">
                    Specify room sharing options and details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRoomTypes((prev) => [...prev, { type: "", details: "" }])
                  }
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Room Type
                </button>
              </div>

              {roomTypes.length > 0 && (
                <div className="mt-3 space-y-2.5">
                  {roomTypes.map((room, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="Room type (e.g. 2-Sharing AC)"
                          value={room.type}
                          onChange={(e) => {
                            const next = [...roomTypes];
                            next[idx] = { ...room, type: e.target.value };
                            setRoomTypes(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          placeholder="Details (e.g. Attached bath, balcony)"
                          value={room.details ?? ""}
                          onChange={(e) => {
                            const next = [...roomTypes];
                            next[idx] = { ...room, details: e.target.value };
                            setRoomTypes(next);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="flex items-center justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            setRoomTypes((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-200 hover:text-red-600"
                          aria-label="Remove room type"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="accommodation_details" className={labelClass}>
                Accommodation Details
              </label>
              <textarea
                id="accommodation_details"
                rows={2}
                disabled={isPending}
                value={accommodationDetails}
                onChange={(e) => setAccommodationDetails(e.target.value)}
                placeholder="Suitable for students and working professionals..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="rules" className={labelClass}>
                Rules & Important Information (Optional)
              </label>
              <textarea
                id="rules"
                rows={2}
                disabled={isPending}
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                placeholder="Gate timings, visitor policy, ID requirement..."
                className={inputClass}
              />
            </div>

            <div>
              <p className={labelClass}>Weekly Food Menu (Optional)</p>
              <p className="mb-3 text-xs text-slate-500">
                Enter Breakfast, Lunch, or Dinner for the days you want to
                display on the PG card.
              </p>
              <div className="space-y-2.5">
                {weeklyMenu.map((item, idx) => (
                  <div
                    key={item.day}
                    className="grid grid-cols-1 gap-2 rounded-md border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="text-xs font-semibold text-slate-800 sm:col-span-2">
                      {item.day}
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        disabled={isPending}
                        placeholder="Breakfast"
                        value={item.breakfast ?? ""}
                        onChange={(e) => {
                          const next = [...weeklyMenu];
                          next[idx] = { ...item, breakfast: e.target.value };
                          setWeeklyMenu(next);
                        }}
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        disabled={isPending}
                        placeholder="Lunch"
                        value={item.lunch ?? ""}
                        onChange={(e) => {
                          const next = [...weeklyMenu];
                          next[idx] = { ...item, lunch: e.target.value };
                          setWeeklyMenu(next);
                        }}
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        disabled={isPending}
                        placeholder="Dinner"
                        value={item.dinner ?? ""}
                        onChange={(e) => {
                          const next = [...weeklyMenu];
                          next[idx] = { ...item, dinner: e.target.value };
                          setWeeklyMenu(next);
                        }}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {businessCategory === "parking" && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vehicle_number" className={labelClass}>
                Vehicle Number Plate
              </label>
              <input
                id="vehicle_number"
                type="text"
                disabled={isPending}
                value={vehicleNumber}
                onChange={(e) =>
                  setVehicleNumber(e.target.value.toUpperCase())
                }
                placeholder="GJ-18-AB-1234"
                className={`${inputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label htmlFor="vehicle_model" className={labelClass}>
                Vehicle Model & Color (Optional)
              </label>
              <input
                id="vehicle_model"
                type="text"
                disabled={isPending}
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="White Swift / Sedan"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="emergency_phone" className={labelClass}>
                Emergency Contact Number (Optional)
              </label>
              <input
                id="emergency_phone"
                type="tel"
                disabled={isPending}
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="parking_note" className={labelClass}>
                Parking Note (Optional)
              </label>
              <input
                id="parking_note"
                type="text"
                disabled={isPending}
                value={parkingNote}
                onChange={(e) => setParkingNote(e.target.value)}
                placeholder="Parked nearby. Call or WhatsApp if you need the car moved."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {businessCategory !== "shop" &&
          businessCategory !== "pg" &&
          businessCategory !== "parking" && (
          <p className="mt-2 text-xs text-slate-500">
            Professional / Service profiles use the standard business showcase,
            contact, location, and social media sections above.
          </p>
        )}
      </section>

      {/* 5. Social Media Links */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          5. Social Media Links
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="instagram_url" className={labelClass}>
              Instagram URL
            </label>
            <input
              id="instagram_url"
              type="url"
              disabled={isPending}
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/yourbusiness"
              className={inputClass}
            />
            {fieldErrors.instagram_url && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.instagram_url}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="facebook_url" className={labelClass}>
              Facebook URL
            </label>
            <input
              id="facebook_url"
              type="url"
              disabled={isPending}
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              placeholder="https://facebook.com/yourbusiness"
              className={inputClass}
            />
            {fieldErrors.facebook_url && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.facebook_url}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 6. Profile Setup & Status */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          6. Digital Card Setup & Status
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="slug" className={labelClass}>
              Public URL Slug *
            </label>
            <input
              id="slug"
              type="text"
              required
              disabled={isPending}
              value={slug}
              onChange={(e) => {
                setSlugEditedManually(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="patel-electronics"
              className={`${inputClass} font-mono`}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Avoid changing the slug after publishing.
            </p>
            {mode === "edit" &&
              initialValues?.slug &&
              slug !== initialValues.slug && (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  Warning: Changing the slug will stop previously printed QR
                  codes from working.
                </p>
              )}
            {fieldErrors.slug && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
            )}
          </div>

          <div>
            <label htmlFor="template_key" className={labelClass}>
              Card Template
            </label>
            <select
              id="template_key"
              disabled={isPending}
              value={templateKey}
              onChange={(e) => setTemplateKey(e.target.value as TemplateKey)}
              className={inputClass}
            >
              {TEMPLATE_KEYS.map((tpl) => (
                <option key={tpl.value} value={tpl.value}>
                  {tpl.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="theme_color" className={labelClass}>
              Brand Color Theme
            </label>
            <select
              id="theme_color"
              disabled={isPending}
              value={themeColor}
              onChange={(e) =>
                setThemeColor(e.target.value as CardThemeColor)
              }
              className={inputClass}
            >
              {THEME_COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className={labelClass}>
              Profile Status
            </label>
            <select
              id="status"
              disabled={isPending}
              value={status}
              onChange={(e) => setStatus(e.target.value as CardStatus)}
              className={inputClass}
            >
              <option value="draft">Draft (Internal Only)</option>
              <option value="published">Published (Public)</option>
              <option value="suspended">Suspended (Unavailable)</option>
            </select>
          </div>
        </div>
      </section>
    </form>
  );
}
