import type { TemplateKey } from "@/types/database";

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

const THEMES: Record<TemplateKey, CardTheme> = {
  shop: {
    key: "shop",
    categoryLabel: "Shop & Retail",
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
  pg: {
    key: "pg",
    categoryLabel: "PG & Accommodation",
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
  professional: {
    key: "professional",
    categoryLabel: "Business Profile",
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
};

export function getCardTheme(templateKey: string): CardTheme {
  if (templateKey === "shop") return THEMES.shop;
  if (templateKey === "pg") return THEMES.pg;
  return THEMES.professional;
}
