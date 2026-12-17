export type CardStatus = "draft" | "published" | "suspended";

export type MediaType = "logo" | "cover" | "gallery" | "product";

export type BusinessCategory = "shop" | "pg" | "professional" | string;

export type TemplateKey = "professional" | "shop" | "pg" | "parking";

export type CardThemeColor =
  | "default"
  | "crimson"
  | "navy"
  | "teal"
  | "emerald"
  | "amber";

export interface ShopProductItem {
  name: string;
  category?: string;
  description?: string;
  price?: string;
}

export interface PgRoomTypeItem {
  type: string;
  details?: string;
}

export interface PgWeeklyMenuItem {
  day: string;
  breakfast?: string;
  lunch?: string;
  dinner?: string;
}

/**
 * Public-safe business profile fields stored in digital_cards.profile_data.
 * Private customer contact/internal records must stay in `customers`.
 */
export interface CardProfileData {
  theme_color?: CardThemeColor;
  business_name?: string;
  owner_name?: string;
  tagline?: string;
  description?: string;
  opening_hours?: string;
  public_phone?: string;
  whatsapp?: string;
  public_email?: string;
  website?: string;
  address?: string;
  google_maps_url?: string;
  instagram_url?: string;
  facebook_url?: string;
  // Shop-specific
  products?: ShopProductItem[];
  services?: string[];
  // PG-specific
  facilities?: string[];
  room_types?: PgRoomTypeItem[];
  weekly_menu?: PgWeeklyMenuItem[];
  accommodation_details?: string;
  rules?: string;
  // Parking / Vehicle QR-specific
  vehicle_number?: string;
  vehicle_model?: string;
  emergency_phone?: string;
  parking_note?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  customer_name: string;
  business_name: string;
  phone: string | null;
  email: string | null;
  business_category: BusinessCategory;
  created_at: string;
  updated_at: string;
}

export interface DigitalCard {
  id: string;
  customer_id: string;
  slug: string;
  template_key: TemplateKey | string;
  profile_data: CardProfileData;
  status: CardStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CardMedia {
  id: string;
  card_id: string;
  image_path: string;
  media_type: MediaType;
  sort_order: number;
  created_at: string;
}

export interface CustomerWithCard extends Customer {
  digital_cards: DigitalCard[];
}

export type QrTagStatus = "unassigned" | "active" | "disabled";

export interface QrTag {
  id: string;
  tag_code: string;
  batch_name: string;
  partner_name: string | null;
  status: QrTagStatus;
  digital_card_id: string | null;
  activated_at: string | null;
  created_at: string;
  updated_at: string;
}
