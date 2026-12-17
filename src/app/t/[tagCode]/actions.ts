"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { activateQrTagSchema } from "@/lib/validations/qrTag";

export interface TagActivationActionState {
  success?: boolean;
  error?: string;
}

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function activateQrTagAction(
  _prevState: TagActivationActionState,
  formData: FormData
): Promise<TagActivationActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Service is not configured yet. Please try again later." };
  }

  const sameAsMobile = formData.get("same_as_mobile") === "on";
  const publicPhone = getString(formData, "public_phone");
  const rawWhatsapp = getString(formData, "whatsapp");

  const parsed = activateQrTagSchema.safeParse({
    tag_code: getString(formData, "tag_code"),
    owner_name: getString(formData, "owner_name"),
    vehicle_number: getString(formData, "vehicle_number"),
    vehicle_model: getString(formData, "vehicle_model"),
    public_phone: publicPhone,
    whatsapp: sameAsMobile ? publicPhone : rawWhatsapp,
    emergency_phone: getString(formData, "emergency_phone"),
    parking_note: getString(formData, "parking_note"),
    website_trap: getString(formData, "website_trap"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      error: firstIssue?.message || "Please check all required fields.",
    };
  }

  const data = parsed.data;
  const supabase = createPublicClient();

  const { error } = await supabase.rpc("activate_qr_tag", {
    p_tag_code: data.tag_code,
    p_owner_name: data.owner_name,
    p_vehicle_number: data.vehicle_number,
    p_public_phone: data.public_phone,
    p_whatsapp: data.whatsapp || null,
    p_emergency_phone: data.emergency_phone || null,
    p_vehicle_model: data.vehicle_model || null,
    p_parking_note: data.parking_note || null,
  });

  if (error) {
    const msg = error.message || "";
    if (msg.toLowerCase().includes("already been activated")) {
      return {
        error:
          "This QR tag has already been activated and cannot be modified.",
      };
    }
    if (msg.toLowerCase().includes("not found")) {
      return { error: "This QR tag code was not found." };
    }
    return {
      error: "Unable to activate this QR tag right now. Please try again.",
    };
  }

  revalidatePath(`/t/${data.tag_code}`);
  return { success: true };
}
