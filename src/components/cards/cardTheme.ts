import type { CardThemeColor, TemplateKey } from "@/types/database";

export interface CardTheme {
  key: TemplateKey;
  categoryLabel: string;
  heroBg: string;
  heroAccentBorder: string;
  accentBarBg: string;
  headerBandBg: string;
  primaryBtnBg: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  iconBg: string;
  iconText: string;
  activeTabBg: string;
}

type ColorPalette = Omit<CardTheme, "key" | "categoryLabel">;

const PALETTES: Record<Exclude<CardThemeColor, "default">, ColorPalette> = {
  crimson: {
    heroBg: "bg-[#8B1A1A]",
    heroAccentBorder: "border-amber-400/40",
    accentBarBg: "bg-red-700",
    headerBandBg: "bg-[#8B1A1A]",
    primaryBtnBg: "bg-red-700 hover:bg-red-800",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
    iconBg: "bg-red-50",
    iconText: "text-red-700",
    activeTabBg: "bg-red-700 text-white",
  },
  navy: {
    heroBg: "bg-[#0B3566]",
    heroAccentBorder: "border-blue-300/30",
    accentBarBg: "bg-[#0B3566]",
    headerBandBg: "bg-[#0B3566]",
    primaryBtnBg: "bg-[#0B3566] hover:bg-[#144D8F]",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-800",
    badgeBorder: "border-slate-200",
    iconBg: "bg-slate-100",
    iconText: "text-[#0B3566]",
    activeTabBg: "bg-[#0B3566] text-white",
  },
  teal: {
    heroBg: "bg-[#0F4C4C]",
    heroAccentBorder: "border-teal-300/30",
    accentBarBg: "bg-teal-700",
    headerBandBg: "bg-[#0F4C4C]",
    primaryBtnBg: "bg-teal-700 hover:bg-teal-800",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-800",
    badgeBorder: "border-teal-200",
    iconBg: "bg-teal-50",
    iconText: "text-teal-700",
    activeTabBg: "bg-teal-700 text-white",
  },
  emerald: {
    heroBg: "bg-[#065F46]",
    heroAccentBorder: "border-emerald-300/30",
    accentBarBg: "bg-emerald-700",
    headerBandBg: "bg-[#065F46]",
    primaryBtnBg: "bg-emerald-700 hover:bg-emerald-800",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-200",
    iconBg: "bg-emerald-50",
    iconText: "text-emerald-700",
    activeTabBg: "bg-emerald-700 text-white",
  },
  amber: {
    heroBg: "bg-[#92400E]",
    heroAccentBorder: "border-amber-300/30",
    accentBarBg: "bg-amber-700",
    headerBandBg: "bg-[#92400E]",
    primaryBtnBg: "bg-amber-700 hover:bg-amber-800",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-900",
    badgeBorder: "border-amber-200",
    iconBg: "bg-amber-50",
    iconText: "text-amber-700",
    activeTabBg: "bg-amber-700 text-white",
  },
};

const CATEGORY_META: Record<
  TemplateKey,
  { label: string; defaultColor: Exclude<CardThemeColor, "default"> }
> = {
  shop: { label: "Shop & Retail", defaultColor: "navy" },
  pg: { label: "PG & Accommodation", defaultColor: "teal" },
  professional: { label: "Business Profile", defaultColor: "navy" },
  parking: { label: "Smart Vehicle QR", defaultColor: "navy" },
};

export function getCardTheme(
  templateKey: string,
  themeColor?: CardThemeColor
): CardTheme {
  const key: TemplateKey =
    templateKey === "shop" ||
    templateKey === "pg" ||
    templateKey === "parking"
      ? templateKey
      : "professional";
  const meta = CATEGORY_META[key];
  const colorKey =
    themeColor && themeColor !== "default" && PALETTES[themeColor]
      ? themeColor
      : meta.defaultColor;

  return {
    key,
    categoryLabel: meta.label,
    ...PALETTES[colorKey],
  };
}
