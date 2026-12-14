import type { TemplateKey } from "@/types/database";

export interface CardTheme {
  key: TemplateKey;
  categoryLabel: string;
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
    accentBarBg: "bg-red-700",
    headerBandBg: "bg-red-800",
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
    accentBarBg: "bg-teal-700",
    headerBandBg: "bg-teal-800",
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
    accentBarBg: "bg-slate-900",
    headerBandBg: "bg-slate-900",
    primaryBtnBg: "bg-slate-900 hover:bg-slate-800",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-800",
    badgeBorder: "border-slate-200",
    iconBg: "bg-slate-100",
    iconText: "text-slate-700",
    activeTabBg: "bg-slate-900 text-white",
  },
};

export function getCardTheme(templateKey: string): CardTheme {
  if (templateKey === "shop") return THEMES.shop;
  if (templateKey === "pg") return THEMES.pg;
  return THEMES.professional;
}
