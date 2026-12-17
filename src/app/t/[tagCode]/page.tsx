import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { CardRenderer } from "@/components/cards/CardRenderer";
import { TagActivationForm } from "@/components/tags/TagActivationForm";
import { SYNCURA_BRAND } from "@/lib/brand";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { CardMedia, CardProfileData, QrTag } from "@/types/database";

interface TagPageProps {
  params: Promise<{ tagCode: string }>;
}

interface PublicCardRow {
  id: string;
  slug: string;
  template_key: string;
  profile_data: CardProfileData;
  status: string;
}

async function fetchTagAndCard(rawTagCode: string): Promise<{
  tag: QrTag | null;
  card: PublicCardRow | null;
  media: CardMedia[];
}> {
  if (!isSupabaseConfigured()) {
    return { tag: null, card: null, media: [] };
  }

  const normalizedCode = decodeURIComponent(rawTagCode).trim().toUpperCase();
  if (!normalizedCode) {
    return { tag: null, card: null, media: [] };
  }

  const supabase = createPublicClient();
  const { data: tag, error: tagError } = await supabase
    .from("qr_tags")
    .select(
      "id, tag_code, batch_name, partner_name, status, digital_card_id, activated_at, created_at, updated_at"
    )
    .eq("tag_code", normalizedCode)
    .maybeSingle();

  if (tagError || !tag) {
    return { tag: null, card: null, media: [] };
  }

  const typedTag = tag as QrTag;
  if (typedTag.status !== "active" || !typedTag.digital_card_id) {
    return { tag: typedTag, card: null, media: [] };
  }

  const { data: card } = await supabase
    .from("digital_cards")
    .select("id, slug, template_key, profile_data, status")
    .eq("id", typedTag.digital_card_id)
    .eq("status", "published")
    .maybeSingle();

  if (!card) {
    return { tag: typedTag, card: null, media: [] };
  }

  const { data: mediaData } = await supabase
    .from("card_media")
    .select("id, card_id, image_path, media_type, sort_order, created_at")
    .eq("card_id", card.id)
    .order("sort_order", { ascending: true });

  return {
    tag: typedTag,
    card: card as PublicCardRow,
    media: (mediaData ?? []) as CardMedia[],
  };
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  await connection();
  const { tagCode } = await params;
  const { tag, card } = await fetchTagAndCard(tagCode);

  if (!tag) {
    return {
      title: "Tag Not Found | Syncura Solutions",
      robots: { index: false, follow: false },
    };
  }

  if (tag.status === "unassigned") {
    return {
      title: `Activate Tag ${tag.tag_code} | Syncura Solutions`,
      robots: { index: false, follow: false },
    };
  }

  const profile = (card?.profile_data ?? {}) as CardProfileData;
  const titleLabel =
    profile.vehicle_number ||
    profile.business_name ||
    `Parking Tag ${tag.tag_code}`;

  return {
    title: `${titleLabel} | Syncura Smart Vehicle QR`,
    robots: { index: false, follow: false },
  };
}

async function TagPageContent({ params }: TagPageProps) {
  await connection();
  const { tagCode } = await params;
  const { tag, card, media } = await fetchTagAndCard(tagCode);

  if (!tag) {
    notFound();
  }

  if (tag.status === "unassigned") {
    return <TagActivationForm tagCode={tag.tag_code} />;
  }

  if (tag.status === "disabled" || !card) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7F7] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E3E7E8] bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-3 text-lg font-bold text-[#0E1113]">
            QR Tag Currently Unavailable
          </h1>
          <p className="mt-1.5 text-sm text-[#5F696D]">
            Tag <span className="font-mono font-semibold">{tag.tag_code}</span>{" "}
            is currently disabled or awaiting verification.
          </p>
          {SYNCURA_BRAND.contactUrl && (
            <a
              href={SYNCURA_BRAND.contactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#0B7A72] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075F58]"
            >
              Contact Syncura Solutions
            </a>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7F7]">
      <CardRenderer
        slug={card.slug}
        templateKey={card.template_key}
        profile={(card.profile_data ?? {}) as CardProfileData}
        media={media}
      />
    </main>
  );
}

export default function PublicTagPage({ params }: TagPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F5F7F7] px-4 py-10">
          <div className="mx-auto h-[520px] max-w-md animate-pulse rounded-2xl border border-[#E3E7E8] bg-white" />
        </main>
      }
    >
      <TagPageContent params={params} />
    </Suspense>
  );
}
