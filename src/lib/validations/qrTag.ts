import { z } from "zod";

export const TAG_CODE_REGEX = /^[A-Z0-9][A-Z0-9-]{2,31}$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .or(z.literal(""));

export const bulkCreateQrTagsSchema = z.object({
  prefix: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, "Prefix must be at least 2 characters.")
    .max(12, "Prefix must be 12 characters or fewer.")
    .regex(
      /^[A-Z0-9][A-Z0-9-]*$/,
      "Prefix may only contain letters, numbers, and hyphens."
    ),
  startNumber: z.coerce
    .number()
    .int()
    .min(1, "Start number must be at least 1.")
    .max(999999, "Start number is too large."),
  count: z.coerce
    .number()
    .int()
    .min(1, "Generate at least 1 tag.")
    .max(250, "Generate up to 250 tags per batch."),
  padLength: z.coerce.number().int().min(3).max(6).default(4),
  batchName: z
    .string()
    .trim()
    .min(2, "Batch name is required.")
    .max(80, "Batch name must be 80 characters or fewer."),
  partnerName: optionalText(80),
});

export const activateQrTagSchema = z.object({
  tag_code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(TAG_CODE_REGEX, "Invalid QR tag code."),
  owner_name: z
    .string()
    .trim()
    .min(2, "Owner name is required.")
    .max(80, "Owner name must be 80 characters or fewer."),
  vehicle_number: z
    .string()
    .trim()
    .min(4, "Valid vehicle number is required.")
    .max(20, "Vehicle number must be 20 characters or fewer.")
    .transform((v) => v.replace(/\s+/g, "").toUpperCase()),
  vehicle_model: optionalText(60),
  public_phone: z
    .string()
    .trim()
    .min(7, "Valid mobile number is required.")
    .max(20, "Mobile number must be 20 characters or fewer."),
  whatsapp: optionalText(20),
  emergency_phone: optionalText(20),
  parking_note: optionalText(220),
  // Simple honeypot to block automated bots
  website_trap: z.string().max(0).optional().or(z.literal("")),
});

export type BulkCreateQrTagsInput = z.infer<typeof bulkCreateQrTagsSchema>;
export type ActivateQrTagInput = z.infer<typeof activateQrTagSchema>;
