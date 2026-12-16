import { z } from "zod";
import type { CardProfileData } from "@/types/database";

export const BUSINESS_CATEGORIES = [
  { value: "shop", label: "Shop / Retail" },
  { value: "pg", label: "PG / Accommodation" },
  { value: "professional", label: "Professional / Service" },
  { value: "parking", label: "Vehicle / Car Parking QR" },
] as const;

export const TEMPLATE_KEYS = [
  { value: "professional", label: "Professional Business" },
  { value: "shop", label: "Shop / Retail Business" },
  { value: "pg", label: "Accommodation / PG Business" },
  { value: "parking", label: "Car Parking QR Sticker" },
] as const;

export const THEME_COLORS = [
  { value: "default", label: "Category Default" },
  { value: "navy", label: "Corporate Navy" },
  { value: "teal", label: "Deep Teal" },
  { value: "emerald", label: "Emerald Green" },
  { value: "amber", label: "Warm Amber" },
  { value: "crimson", label: "Brand Crimson" },
] as const;

export const PG_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const CARD_STATUSES = ["draft", "published", "suspended"] as const;

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const url = new URL(val);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http:// or https:// URL." }
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .refine((val) => !val || z.string().email().safeParse(val).success, {
    message: "Enter a valid email address.",
  });

const shopProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required."),
  category: z.string().trim().optional(),
  description: z.string().trim().optional(),
  price: z.string().trim().optional(),
});

const pgRoomTypeSchema = z.object({
  type: z.string().trim().min(1, "Room type is required."),
  details: z.string().trim().optional(),
});

const pgWeeklyMenuSchema = z.object({
  day: z.string().trim().min(1),
  breakfast: z.string().trim().optional(),
  lunch: z.string().trim().optional(),
  dinner: z.string().trim().optional(),
});

const optionalPhoneSchema = z
  .string()
  .trim()
  .refine((val) => !val || val.length >= 7, {
    message: "Contact phone number must be at least 7 characters.",
  });

export const customerWithCardSchema = z.object({
  // Private customer fields (stored in `customers`)
  customer_name: z.string().trim().min(2, "Customer name is required."),
  business_name: z.string().trim().min(2, "Business name is required."),
  phone: optionalPhoneSchema.optional().default(""),
  email: optionalEmailSchema.optional().default(""),
  business_category: z.string().trim().min(1, "Business category is required."),

  // Digital card fields (stored in `digital_cards`)
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      SLUG_REGEX,
      "Slug must contain only lowercase letters, numbers, and single hyphens."
    ),
  template_key: z
    .enum(["professional", "shop", "pg", "parking"])
    .default("professional"),
  theme_color: z
    .enum(["default", "crimson", "navy", "teal", "emerald", "amber"])
    .optional()
    .default("default"),
  status: z.enum(CARD_STATUSES).default("draft"),

  // Public-safe profile_data fields
  owner_name: z.string().trim().optional().default(""),
  tagline: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  opening_hours: z.string().trim().optional().default(""),
  public_phone: z.string().trim().optional().default(""),
  whatsapp: z.string().trim().optional().default(""),
  public_email: optionalEmailSchema.optional().default(""),
  website: optionalUrlSchema.optional().default(""),
  address: z.string().trim().optional().default(""),
  google_maps_url: optionalUrlSchema.optional().default(""),
  instagram_url: optionalUrlSchema.optional().default(""),
  facebook_url: optionalUrlSchema.optional().default(""),

  // Category-specific fields
  products: z.array(shopProductSchema).optional().default([]),
  services: z.array(z.string().trim().min(1)).optional().default([]),
  facilities: z.array(z.string().trim().min(1)).optional().default([]),
  room_types: z.array(pgRoomTypeSchema).optional().default([]),
  weekly_menu: z.array(pgWeeklyMenuSchema).optional().default([]),
  accommodation_details: z.string().trim().optional().default(""),
  rules: z.string().trim().optional().default(""),
  vehicle_number: z.string().trim().optional().default(""),
  vehicle_model: z.string().trim().optional().default(""),
  emergency_phone: z.string().trim().optional().default(""),
  parking_note: z.string().trim().optional().default(""),
});

export type CustomerWithCardInput = z.infer<typeof customerWithCardSchema>;

/**
 * Strips empty strings/arrays and builds clean public-safe JSONB for digital_cards.profile_data.
 */
export function buildProfileData(input: CustomerWithCardInput): CardProfileData {
  const data: CardProfileData = {
    business_name: input.business_name,
  };

  if (input.theme_color && input.theme_color !== "default") {
    data.theme_color = input.theme_color;
  }

  if (input.owner_name) data.owner_name = input.owner_name;
  if (input.tagline) data.tagline = input.tagline;
  if (input.description) data.description = input.description;
  if (input.opening_hours) data.opening_hours = input.opening_hours;
  if (input.public_phone) data.public_phone = input.public_phone;
  if (input.whatsapp) data.whatsapp = input.whatsapp;
  if (input.public_email) data.public_email = input.public_email;
  if (input.website) data.website = input.website;
  if (input.address) data.address = input.address;
  if (input.google_maps_url) data.google_maps_url = input.google_maps_url;
  if (input.instagram_url) data.instagram_url = input.instagram_url;
  if (input.facebook_url) data.facebook_url = input.facebook_url;

  if (input.business_category === "shop") {
    if (input.products.length > 0) data.products = input.products;
    if (input.services.length > 0) data.services = input.services;
  } else if (input.business_category === "pg") {
    if (input.facilities.length > 0) data.facilities = input.facilities;
    if (input.room_types.length > 0) data.room_types = input.room_types;
    const cleanMenu = input.weekly_menu.filter(
      (m) => m.breakfast || m.lunch || m.dinner
    );
    if (cleanMenu.length > 0) data.weekly_menu = cleanMenu;
    if (input.accommodation_details) {
      data.accommodation_details = input.accommodation_details;
    }
    if (input.rules) data.rules = input.rules;
  } else if (input.business_category === "parking") {
    if (input.vehicle_number) data.vehicle_number = input.vehicle_number;
    if (input.vehicle_model) data.vehicle_model = input.vehicle_model;
    if (input.emergency_phone) data.emergency_phone = input.emergency_phone;
    if (input.parking_note) data.parking_note = input.parking_note;
  }

  return data;
}
