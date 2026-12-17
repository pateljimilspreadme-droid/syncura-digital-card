"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Car, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import {
  activateQrTagAction,
  type TagActivationActionState,
} from "@/app/t/[tagCode]/actions";
import { SYNCURA_BRAND } from "@/lib/brand";

interface TagActivationFormProps {
  tagCode: string;
}

const initialState: TagActivationActionState = {};

export function TagActivationForm({ tagCode }: TagActivationFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    activateQrTagAction,
    initialState
  );
  const [sameAsMobile, setSameAsMobile] = useState(true);

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <div className="min-h-screen bg-[#F5F7F7] px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#E3E7E8] bg-white shadow-sm">
        {/* Top Branded Header */}
        <div className="border-b border-[#E3E7E8] bg-[#0E1113] px-6 py-6 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3DD6C8]/40 bg-[#0B7A72]/25 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#3DD6C8] uppercase">
              <Car className="h-3.5 w-3.5" />
              <span>Smart Vehicle QR</span>
            </span>
            <span className="rounded-md border border-[#262C2F] bg-[#15191B] px-2.5 py-1 font-mono text-xs font-semibold text-white">
              {tagCode}
            </span>
          </div>

          <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
            Activate Your Parking Tag
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Enter your vehicle and contact details once. After saving, this QR
            code will immediately display your digital parking card.
          </p>
        </div>

        {/* One-Time Lock Notice */}
        <div className="flex items-start gap-2.5 border-b border-[#E3E7E8] bg-[#E3F7F5] px-6 py-3 text-xs text-[#075F58]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B7A72]" />
          <p>
            <strong>One-time setup:</strong> Once saved, details are locked for
            security so nobody scanning your car can edit them.
          </p>
        </div>

        {state.success ? (
          <div className="p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#0B7A72]" />
            <h2 className="mt-3 text-base font-bold text-[#0E1113]">
              Tag Activated Successfully
            </h2>
            <p className="mt-1 text-xs text-[#5F696D]">
              Loading your live digital parking card...
            </p>
          </div>
        ) : (
          <form action={formAction} className="space-y-4 p-6">
            <input type="hidden" name="tag_code" value={tagCode} />
            <input
              type="text"
              name="website_trap"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {state.error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
              >
                {state.error}
              </div>
            )}

            <div>
              <label
                htmlFor="owner_name"
                className="block text-xs font-semibold text-[#0E1113]"
              >
                Vehicle Owner Name <span className="text-red-600">*</span>
              </label>
              <input
                id="owner_name"
                name="owner_name"
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Rajesh Patel"
                className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="vehicle_number"
                  className="block text-xs font-semibold text-[#0E1113]"
                >
                  Vehicle Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="vehicle_number"
                  name="vehicle_number"
                  type="text"
                  required
                  maxLength={20}
                  placeholder="e.g. GJ09DP4932"
                  className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 font-mono text-sm uppercase text-[#0E1113] placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
                />
              </div>

              <div>
                <label
                  htmlFor="vehicle_model"
                  className="block text-xs font-semibold text-[#0E1113]"
                >
                  Vehicle Model{" "}
                  <span className="font-normal text-[#5F696D]">(Optional)</span>
                </label>
                <input
                  id="vehicle_model"
                  name="vehicle_model"
                  type="text"
                  maxLength={60}
                  placeholder="e.g. Hyundai Creta"
                  className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="public_phone"
                className="block text-xs font-semibold text-[#0E1113]"
              >
                Mobile / Call Number <span className="text-red-600">*</span>
              </label>
              <input
                id="public_phone"
                name="public_phone"
                type="tel"
                required
                maxLength={20}
                placeholder="e.g. +91 98765 43210"
                className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
              />
            </div>

            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#3E474B]">
                <input
                  type="checkbox"
                  name="same_as_mobile"
                  checked={sameAsMobile}
                  onChange={(e) => setSameAsMobile(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CDD3D5] text-[#0B7A72] focus:ring-[#0B7A72]"
                />
                <span>WhatsApp number is same as Mobile number</span>
              </label>

              {!sameAsMobile && (
                <div>
                  <label
                    htmlFor="whatsapp"
                    className="block text-xs font-semibold text-[#0E1113]"
                  >
                    WhatsApp Number
                  </label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    maxLength={20}
                    placeholder="e.g. +91 98765 43210"
                    className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="emergency_phone"
                className="block text-xs font-semibold text-[#0E1113]"
              >
                Emergency Contact Number{" "}
                <span className="font-normal text-[#5F696D]">(Optional)</span>
              </label>
              <input
                id="emergency_phone"
                name="emergency_phone"
                type="tel"
                maxLength={20}
                placeholder="Alternate family/friend number"
                className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2.5 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
              />
            </div>

            <div>
              <label
                htmlFor="parking_note"
                className="block text-xs font-semibold text-[#0E1113]"
              >
                Parking Note{" "}
                <span className="font-normal text-[#5F696D]">(Optional)</span>
              </label>
              <textarea
                id="parking_note"
                name="parking_note"
                rows={2}
                maxLength={220}
                placeholder="e.g. Please call or WhatsApp before towing. I will move the vehicle immediately."
                className="mt-1 block w-full rounded-lg border border-[#CDD3D5] bg-white px-3 py-2 text-sm text-[#0E1113] placeholder:text-slate-400 focus:border-[#0B7A72] focus:outline-none focus:ring-1 focus:ring-[#0B7A72]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B7A72] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#075F58] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {isPending
                  ? "Activating Tag..."
                  : "Save & Activate Parking Tag"}
              </span>
            </button>
          </form>
        )}

        <div className="border-t border-[#E3E7E8] bg-[#F5F7F7] px-6 py-3.5 text-center text-[11px] text-[#5F696D]">
          Powered by{" "}
          {SYNCURA_BRAND.websiteUrl ? (
            <a
              href={SYNCURA_BRAND.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0B7A72] hover:underline"
            >
              Syncura Solutions
            </a>
          ) : (
            <span className="font-semibold text-[#0B7A72]">
              Syncura Solutions
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
