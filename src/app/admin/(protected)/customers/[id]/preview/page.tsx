import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CardRenderer } from "@/components/cards/CardRenderer";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  CardMedia,
  CardProfileData,
  CustomerWithCard,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Card Preview | Syncura Digital Card Admin",
};

interface AdminPreviewPageProps {
  params: Promise<{ id: string }>;
}

async function PreviewContent({ params }: AdminPreviewPageProps) {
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

  const { data: mediaData } = await supabase
    .from("card_media")
    .select("*")
    .eq("card_id", card.id)
    .order("sort_order", { ascending: true });

  const media = (mediaData ?? []) as CardMedia[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Customers
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-sm font-medium text-slate-900">
            Admin Preview
          </span>
          <StatusBadge status={card.status} />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/customers/${customer.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Link>
          {card.status === "published" && (
            <Link
              href={`/${card.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Live URL
            </Link>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F6F9] shadow-sm">
        <CardRenderer
          slug={card.slug}
          templateKey={card.template_key}
          profile={(card.profile_data ?? {}) as CardProfileData}
          media={media}
          isPreview
        />
      </div>
    </div>
  );
}

export default function AdminPreviewPage({ params }: AdminPreviewPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-64 w-full max-w-xl rounded-lg border border-slate-200 bg-white" />
      }
    >
      <PreviewContent params={params} />
    </Suspense>
  );
}
