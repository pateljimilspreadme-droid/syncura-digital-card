"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  CARD_MEDIA_BUCKET,
  getExtensionForMime,
  MAX_GALLERY_ITEMS,
  validateImageFile,
} from "@/lib/supabase/storage";

export interface MediaActionResult {
  error: string | null;
}

const uploadMetaSchema = z.object({
  cardId: z.string().uuid("Invalid card ID."),
  customerId: z.string().uuid("Invalid customer ID."),
  mediaType: z.enum(["logo", "cover", "gallery"]),
});

const deleteMetaSchema = z.object({
  mediaId: z.string().uuid("Invalid media ID."),
  customerId: z.string().uuid("Invalid customer ID."),
});

export async function uploadCardMediaAction(
  formData: FormData
): Promise<MediaActionResult> {
  await requireAdmin();

  const parsed = uploadMetaSchema.safeParse({
    cardId: formData.get("cardId"),
    customerId: formData.get("customerId"),
    mediaType: formData.get("mediaType"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid upload request." };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Please select an image file to upload." };
  }

  const fileError = validateImageFile(file);
  if (fileError) {
    return { error: fileError };
  }

  const { cardId, customerId, mediaType } = parsed.data;
  const supabase = await createClient();

  // Verify the card belongs to the customer
  const { data: card, error: cardError } = await supabase
    .from("digital_cards")
    .select("id")
    .eq("id", cardId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (cardError || !card) {
    return { error: "Digital card not found." };
  }

  // Fetch existing media for this card + mediaType before uploading
  const { data: existingMedia, error: existingError } = await supabase
    .from("card_media")
    .select("id, image_path, sort_order")
    .eq("card_id", cardId)
    .eq("media_type", mediaType)
    .order("sort_order", { ascending: true });

  if (existingError) {
    return { error: "Unable to check existing media records." };
  }

  if (mediaType === "gallery" && (existingMedia?.length ?? 0) >= MAX_GALLERY_ITEMS) {
    return {
      error: `Gallery limit reached (maximum ${MAX_GALLERY_ITEMS} images).`,
    };
  }

  const ext = getExtensionForMime(file.type);
  const newPath = `cards/${cardId}/${mediaType}/${crypto.randomUUID()}.${ext}`;

  // 1. Upload the new file first; if this fails, existing media remains untouched.
  const { error: uploadError } = await supabase.storage
    .from(CARD_MEDIA_BUCKET)
    .upload(newPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: "Failed to upload image to storage. Please try again." };
  }

  const nextSortOrder =
    mediaType === "gallery"
      ? (existingMedia?.[existingMedia.length - 1]?.sort_order ?? -1) + 1
      : 0;

  // 2. Insert the new card_media record. If DB insert fails, remove the newly uploaded file.
  const { error: insertError } = await supabase.from("card_media").insert({
    card_id: cardId,
    image_path: newPath,
    media_type: mediaType,
    sort_order: nextSortOrder,
  });

  if (insertError) {
    await supabase.storage.from(CARD_MEDIA_BUCKET).remove([newPath]);
    return { error: "Failed to save image metadata. Existing media was preserved." };
  }

  // 3. Safe replacement: only delete previous logo/cover after new upload + DB insert succeed.
  if (
    (mediaType === "logo" || mediaType === "cover") &&
    existingMedia &&
    existingMedia.length > 0
  ) {
    const oldIds = existingMedia.map((m) => m.id);
    const oldPaths = existingMedia.map((m) => m.image_path);

    await supabase.from("card_media").delete().in("id", oldIds);
    await supabase.storage.from(CARD_MEDIA_BUCKET).remove(oldPaths);
  }

  revalidatePath(`/admin/customers/${customerId}/edit`);
  revalidatePath(`/admin/customers/${customerId}/preview`);
  return { error: null };
}

export async function deleteCardMediaAction(
  mediaId: string,
  customerId: string
): Promise<MediaActionResult> {
  await requireAdmin();

  const parsed = deleteMetaSchema.safeParse({ mediaId, customerId });
  if (!parsed.success) {
    return { error: "Invalid delete request." };
  }

  const supabase = await createClient();

  const { data: mediaRow, error: fetchError } = await supabase
    .from("card_media")
    .select("id, image_path, card_id")
    .eq("id", parsed.data.mediaId)
    .maybeSingle();

  if (fetchError || !mediaRow) {
    return { error: "Image record not found." };
  }

  const { error: deleteRowError } = await supabase
    .from("card_media")
    .delete()
    .eq("id", mediaRow.id);

  if (deleteRowError) {
    return { error: "Failed to delete image record." };
  }

  await supabase.storage.from(CARD_MEDIA_BUCKET).remove([mediaRow.image_path]);

  revalidatePath(`/admin/customers/${parsed.data.customerId}/edit`);
  revalidatePath(`/admin/customers/${parsed.data.customerId}/preview`);
  return { error: null };
}
