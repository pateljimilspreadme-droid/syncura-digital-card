"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  buildProfileData,
  CARD_STATUSES,
  customerWithCardSchema,
  type CustomerWithCardInput,
} from "@/lib/validation/customer";
import type { CardStatus } from "@/types/database";

export interface CustomerMutationResult {
  error: string | null;
  fieldErrors?: Record<string, string>;
}

const statusUpdateSchema = z.object({
  cardId: z.string().uuid("Invalid card identifier."),
  status: z.enum(CARD_STATUSES),
});

function formatZodErrors(error: z.ZodError): CustomerMutationResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return {
    error: error.issues[0]?.message ?? "Please check the highlighted fields.",
    fieldErrors,
  };
}

export async function createCustomerWithCardAction(
  payload: CustomerWithCardInput
): Promise<CustomerMutationResult> {
  await requireAdmin();

  const parsed = customerWithCardSchema.safeParse(payload);
  if (!parsed.success) {
    return formatZodErrors(parsed.error);
  }

  const input = parsed.data;
  const supabase = await createClient();

  // Check slug availability first
  const { data: existingCard, error: slugCheckError } = await supabase
    .from("digital_cards")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();

  if (slugCheckError) {
    return { error: "Unable to verify slug availability. Please try again." };
  }

  if (existingCard) {
    return {
      error: "This profile URL slug is already in use. Choose another slug.",
      fieldErrors: { slug: "This slug is already taken." },
    };
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({
      customer_name: input.customer_name,
      business_name: input.business_name,
      phone: input.phone || null,
      email: input.email || null,
      business_category: input.business_category,
    })
    .select("id")
    .single();

  if (customerError || !customer) {
    return { error: "Failed to create customer record. Please try again." };
  }

  const profileData = buildProfileData(input);
  const publishedAt =
    input.status === "published" ? new Date().toISOString() : null;

  const { error: cardError } = await supabase.from("digital_cards").insert({
    customer_id: customer.id,
    slug: input.slug,
    template_key: input.template_key,
    profile_data: profileData,
    status: input.status,
    published_at: publishedAt,
  });

  if (cardError) {
    // Clean up orphaned customer row if card creation failed
    await supabase.from("customers").delete().eq("id", customer.id);

    if (cardError.code === "23505") {
      return {
        error: "This profile URL slug is already in use.",
        fieldErrors: { slug: "This slug is already taken." },
      };
    }
    return { error: "Failed to create digital card profile. Please try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/customers");
  redirect("/admin/customers?saved=created");
}

export async function updateCustomerWithCardAction(
  customerId: string,
  cardId: string,
  payload: CustomerWithCardInput
): Promise<CustomerMutationResult> {
  await requireAdmin();

  const idCheck = z
    .object({
      customerId: z.string().uuid(),
      cardId: z.string().uuid(),
    })
    .safeParse({ customerId, cardId });

  if (!idCheck.success) {
    return { error: "Invalid customer or card identifier." };
  }

  const parsed = customerWithCardSchema.safeParse(payload);
  if (!parsed.success) {
    return formatZodErrors(parsed.error);
  }

  const input = parsed.data;
  const supabase = await createClient();

  // Check slug uniqueness excluding current card
  const { data: conflictingCard, error: slugCheckError } = await supabase
    .from("digital_cards")
    .select("id")
    .eq("slug", input.slug)
    .neq("id", cardId)
    .maybeSingle();

  if (slugCheckError) {
    return { error: "Unable to verify slug availability. Please try again." };
  }

  if (conflictingCard) {
    return {
      error: "This profile URL slug is already in use by another card.",
      fieldErrors: { slug: "This slug is already taken." },
    };
  }

  const { data: existingCard, error: existingCardError } = await supabase
    .from("digital_cards")
    .select("published_at")
    .eq("id", cardId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (existingCardError || !existingCard) {
    return { error: "Digital card record not found." };
  }

  const { error: customerError } = await supabase
    .from("customers")
    .update({
      customer_name: input.customer_name,
      business_name: input.business_name,
      phone: input.phone || null,
      email: input.email || null,
      business_category: input.business_category,
    })
    .eq("id", customerId);

  if (customerError) {
    return { error: "Failed to update customer details." };
  }

  const profileData = buildProfileData(input);
  const publishedAt =
    input.status === "published"
      ? existingCard.published_at ?? new Date().toISOString()
      : existingCard.published_at;

  const { error: cardError } = await supabase
    .from("digital_cards")
    .update({
      slug: input.slug,
      template_key: input.template_key,
      profile_data: profileData,
      status: input.status,
      published_at: publishedAt,
    })
    .eq("id", cardId)
    .eq("customer_id", customerId);

  if (cardError) {
    if (cardError.code === "23505") {
      return {
        error: "This profile URL slug is already in use.",
        fieldErrors: { slug: "This slug is already taken." },
      };
    }
    return { error: "Failed to update digital card profile." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${customerId}/edit`);
  redirect("/admin/customers?saved=updated");
}

export async function updateCardStatusAction(
  cardId: string,
  nextStatus: CardStatus
): Promise<{ error: string | null }> {
  await requireAdmin();

  const parsed = statusUpdateSchema.safeParse({ cardId, status: nextStatus });
  if (!parsed.success) {
    return { error: "Invalid status update request." };
  }

  const supabase = await createClient();
  const updatePayload: { status: CardStatus; published_at?: string } = {
    status: parsed.data.status,
  };

  if (parsed.data.status === "published") {
    const { data: current } = await supabase
      .from("digital_cards")
      .select("published_at")
      .eq("id", parsed.data.cardId)
      .maybeSingle();

    if (!current?.published_at) {
      updatePayload.published_at = new Date().toISOString();
    }
  }

  const { error } = await supabase
    .from("digital_cards")
    .update(updatePayload)
    .eq("id", parsed.data.cardId);

  if (error) {
    return { error: "Failed to update card status." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/customers");
  return { error: null };
}
