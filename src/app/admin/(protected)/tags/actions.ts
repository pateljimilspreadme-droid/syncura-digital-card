"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { bulkCreateQrTagsSchema } from "@/lib/validations/qrTag";

export interface BulkTagActionState {
  successMessage?: string;
  error?: string;
}

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function bulkCreateQrTagsAction(
  _prevState: BulkTagActionState,
  formData: FormData
): Promise<BulkTagActionState> {
  await requireAdmin();

  const parsed = bulkCreateQrTagsSchema.safeParse({
    prefix: getString(formData, "prefix"),
    startNumber: getString(formData, "startNumber"),
    count: getString(formData, "count"),
    padLength: getString(formData, "padLength") || 4,
    batchName: getString(formData, "batchName"),
    partnerName: getString(formData, "partnerName"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid batch details.",
    };
  }

  const { prefix, startNumber, count, padLength, batchName, partnerName } =
    parsed.data;

  const normalizedPrefix = prefix.endsWith("-") ? prefix : `${prefix}-`;
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const num = String(startNumber + i).padStart(padLength, "0");
    codes.push(`${normalizedPrefix}${num}`);
  }

  const supabase = await createClient();

  const { data: existing, error: checkError } = await supabase
    .from("qr_tags")
    .select("tag_code")
    .in("tag_code", codes)
    .limit(5);

  if (checkError) {
    return {
      error:
        "Could not check existing tags. Make sure migration 0006_qr_tags_inventory.sql is applied.",
    };
  }

  if (existing && existing.length > 0) {
    const duplicates = existing.map((row) => row.tag_code).join(", ");
    return {
      error: `Tag code(s) already exist: ${duplicates}. Adjust Start Number and try again.`,
    };
  }

  const rows = codes.map((tagCode) => ({
    tag_code: tagCode,
    batch_name: batchName,
    partner_name: partnerName || null,
    status: "unassigned" as const,
  }));

  const { error: insertError } = await supabase.from("qr_tags").insert(rows);

  if (insertError) {
    return { error: insertError.message || "Failed to create QR tags." };
  }

  revalidatePath("/admin/tags");
  return {
    successMessage: `Created ${codes.length} QR tags (${codes[0]} to ${codes[codes.length - 1]}).`,
  };
}

export async function toggleDisableQrTagAction(
  tagId: string,
  tagCode: string,
  currentlyDisabled: boolean,
  hasLinkedCard: boolean
): Promise<{ error?: string }> {
  await requireAdmin();
  const supabase = await createClient();

  const nextStatus = currentlyDisabled
    ? hasLinkedCard
      ? "active"
      : "unassigned"
    : "disabled";

  const { error } = await supabase
    .from("qr_tags")
    .update({ status: nextStatus })
    .eq("id", tagId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/tags");
  revalidatePath(`/t/${tagCode}`);
  return {};
}

export async function resetQrTagAction(
  tagId: string,
  tagCode: string
): Promise<{ error?: string }> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("qr_tags")
    .update({
      status: "unassigned",
      digital_card_id: null,
      activated_at: null,
    })
    .eq("id", tagId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/tags");
  revalidatePath(`/t/${tagCode}`);
  return {};
}
