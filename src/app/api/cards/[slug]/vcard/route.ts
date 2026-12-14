import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { CardProfileData } from "@/types/database";

function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503 }
    );
  }

  const { slug } = await context.params;
  const supabase = createPublicClient();

  const { data: card, error } = await supabase
    .from("digital_cards")
    .select("slug, status, profile_data")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !card || card.status !== "published") {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const profile = (card.profile_data ?? {}) as CardProfileData;
  const businessName = profile.business_name || card.slug;
  const fullName = profile.owner_name || businessName;

  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(fullName)}`,
    `ORG:${escapeVCardValue(businessName)}`,
  ];

  if (profile.public_phone) {
    lines.push(`TEL;TYPE=WORK,VOICE:${escapeVCardValue(profile.public_phone)}`);
  }
  if (profile.public_email) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeVCardValue(profile.public_email)}`);
  }
  if (profile.website) {
    lines.push(`URL:${escapeVCardValue(profile.website)}`);
  }
  if (profile.address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(profile.address)};;;;`);
  }

  lines.push("END:VCARD");

  const vcardBody = `${lines.join("\r\n")}\r\n`;

  return new Response(vcardBody, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${card.slug}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
