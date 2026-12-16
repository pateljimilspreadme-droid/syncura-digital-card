import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft, Eye, Pencil } from "lucide-react";
import { QrCodePanel } from "@/components/admin/QrCodePanel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { getCardTheme } from "@/components/cards/cardTheme";
import { requireAdmin } from "@/lib/auth";
import { buildCardPublicUrl, generateQrAssets } from "@/lib/qr";
import { createClient } from "@/lib/supabase/server";
import type { CardProfileData, CustomerWithCard } from "@/types/database";

export const metadata: Metadata = {
  title: "QR Code | Syncura Digital Card Admin",
};

interface CustomerQrPageProps {
  params: Promise<{ id: string }>;
}

const BRAND_HEX_MAP: Record<string, string> = {
  crimson: "#8B1A1A",
  navy: "#0B3566",
  teal: "#0F4C4C",
  emerald: "#065F46",
  amber: "#92400E",
};

function resolveBrandHex(
  templateKey: string,
  themeColor?: string
): string {
  if (themeColor && themeColor !== "default" && BRAND_HEX_MAP[themeColor]) {
    return BRAND_HEX_MAP[themeColor];
  }
  if (templateKey === "pg") return BRAND_HEX_MAP.teal;
  return BRAND_HEX_MAP.navy;
}

async function QrContent({ params }: CustomerQrPageProps) {
  await requireAdmin();
  const { id } = await params;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*, digital_cards(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const customer = data as CustomerWithCard;
  const card = customer.digital_cards[0];

  if (!card) {
    notFound();
  }

  const { url: publicUrl, error: urlError } = buildCardPublicUrl(card.slug);

  if (!publicUrl || urlError) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Customers
        </Link>
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{urlError ?? "Unable to determine public URL for QR code."}</span>
        </div>
      </div>
    );
  }

  const profile = (card.profile_data ?? {}) as CardProfileData;
  const theme = getCardTheme(card.template_key, profile.theme_color);
  const brandHex = resolveBrandHex(card.template_key, profile.theme_color);
  const { pngDataUrl, svgMarkup } = await generateQrAssets(publicUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Customers
          </Link>
          <span className="text-slate-300">|</span>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">
            QR Code Studio
          </h1>
          <StatusBadge status={card.status} />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/customers/${customer.id}/preview`}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Link>
          <Link
            href={`/admin/customers/${customer.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
        </div>
      </div>

      <QrCodePanel
        businessName={customer.business_name}
        categoryLabel={theme.categoryLabel}
        tagline={profile.tagline ?? ""}
        brandHex={brandHex}
        templateKey={card.template_key}
        vehicleNumber={profile.vehicle_number ?? ""}
        slug={card.slug}
        status={card.status}
        publicUrl={publicUrl}
        pngDataUrl={pngDataUrl}
        svgMarkup={svgMarkup}
      />
    </div>
  );
}

export default function CustomerQrPage({ params }: CustomerQrPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 w-full max-w-5xl rounded-xl border border-slate-200 bg-white" />
      }
    >
      <QrContent params={params} />
    </Suspense>
  );
}
