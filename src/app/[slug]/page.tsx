import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardRenderer } from "@/components/cards/CardRenderer";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { CardMedia, CardProfileData } from "@/types/database";

interface PublicCardPageProps {
  params: Promise<{ slug: string }>;
}

interface PublicCardRow {
  id: string;
  slug: string;
  template_key: string;
  profile_data: CardProfileData;
  status: string;
}

async function fetchPublishedCard(slug: string): Promise<{
  card: PublicCardRow | null;
  media: CardMedia[];
}> {
  if (!isSupabaseConfigured()) {
    return { card: null, media: [] };
  }

  const supabase = createPublicClient();
  const { data: card, error: cardError } = await supabase
    .from("digital_cards")
    .select("id, slug, template_key, profile_data, status")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (cardError || !card) {
    return { card: null, media: [] };
  }

  const { data: mediaData } = await supabase
    .from("card_media")
    .select("id, card_id, image_path, media_type, sort_order, created_at")
    .eq("card_id", card.id)
    .order("sort_order", { ascending: true });

  return {
    card: card as PublicCardRow,
    media: (mediaData ?? []) as CardMedia[],
  };
}

export async function generateMetadata({
  params,
}: PublicCardPageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const { card } = await fetchPublishedCard(slug);

  if (!card) {
    return {
      title: "Card Not Found | Syncura Digital Card",
      robots: { index: false, follow: false },
    };
  }

  const profile = (card.profile_data ?? {}) as CardProfileData;
  const businessName = profile.business_name || "Digital Visiting Card";
  const description =
    profile.tagline || profile.description || undefined;
  const { NEXT_PUBLIC_APP_URL } = getPublicEnv();
  const baseUrl = NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");

  return {
    title: `${businessName} | Syncura Digital Card`,
    description,
    alternates: {
      canonical: `${baseUrl}/${card.slug}`,
    },
  };
}

async function PublicCardContent({ params }: PublicCardPageProps) {
  await connection();
  const { slug } = await params;
  const { card, media } = await fetchPublishedCard(slug);

  if (!card || card.status !== "published") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-100 px-3 py-4 sm:px-4 sm:py-8">
      <CardRenderer
        slug={card.slug}
        templateKey={card.template_key}
        profile={(card.profile_data ?? {}) as CardProfileData}
        media={media}
      />
    </main>
  );
}

export default function PublicCardPage({ params }: PublicCardPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-10">
          <div className="mx-auto h-64 w-full max-w-xl rounded-lg border border-slate-200 bg-white" />
        </main>
      }
    >
      <PublicCardContent params={params} />
    </Suspense>
  );
}
