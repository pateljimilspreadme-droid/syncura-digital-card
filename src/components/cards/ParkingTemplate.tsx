import Image from "next/image";
import {
  AlertCircle,
  Car,
  MessageCircle,
  Phone,
  PhoneCall,
} from "lucide-react";
import { ShareProfileButton } from "@/components/cards/ShareProfileButton";
import type { CardProfileData } from "@/types/database";

interface ParkingTemplateProps {
  slug: string;
  profile: CardProfileData;
  isPreview?: boolean;
}

function sanitizeTel(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function sanitizeWa(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function ParkingTemplate({ slug, profile }: ParkingTemplateProps) {
  const title = profile.business_name || "Vehicle Owner";
  const telNumber = profile.public_phone ? sanitizeTel(profile.public_phone) : "";
  const waNumber = profile.whatsapp ? sanitizeWa(profile.whatsapp) : "";
  const emergencyNumber = profile.emergency_phone
    ? sanitizeTel(profile.emergency_phone)
    : "";

  const waMessage = encodeURIComponent(
    `Hi, I scanned your Syncura Smart Vehicle QR${
      profile.vehicle_number ? ` (${profile.vehicle_number})` : ""
    } regarding your parked vehicle.`
  );

  return (
    <div className="space-y-6 bg-[#F5F7F7]">
      {/* Syncura Solutions Branded Hero (Graphite Dark + Signal Teal) */}
      <section className="border-b border-[#262C2F] bg-[#0B0D0E] text-white">
        <div className="animate-card-up mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#0E9488]/40 bg-[#15191B] px-3 py-1.5 text-xs font-semibold text-[#3DD6C8]">
            <Image
              src="/syncura-logo.png"
              alt="Syncura Solutions"
              width={18}
              height={18}
              className="rounded"
            />
            <span>Syncura Solutions · Smart Vehicle QR</span>
          </div>

          <div className="mt-5 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#262C2F] bg-[#15191B] text-[#3DD6C8] sm:h-16 sm:w-16">
              <Car className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
              {profile.vehicle_number && (
                <div className="mt-2 inline-flex items-center rounded-md border border-[#CDD3D5] bg-white px-3 py-1 font-mono text-sm font-bold tracking-wider text-[#0E1113]">
                  {profile.vehicle_number}
                </div>
              )}
              {profile.vehicle_model && (
                <p className="mt-2 text-sm text-[#CDD3D5]">
                  {profile.vehicle_model}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="animate-card-up animate-delay-1 mx-auto max-w-2xl space-y-5 px-4 sm:px-6">
        {/* Instant Contact Actions */}
        <section className="rounded-2xl border border-[#E3E7E8] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold tracking-tight text-[#0E1113]">
            Contact Vehicle Owner
          </h2>
          <p className="mt-1 text-xs text-[#5F696D]">
            Need the car moved or reporting an issue? Reach the owner
            directly.
          </p>

          <div className="mt-4 space-y-3">
            {telNumber && (
              <a
                href={`tel:${telNumber}`}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0B7A72] px-4 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#075F58]"
              >
                <Phone className="h-4 w-4" />
                <span>Call Vehicle Owner</span>
              </a>
            )}

            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0E1113] px-4 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#2A3134]"
              >
                <MessageCircle className="h-4 w-4 text-[#3DD6C8]" />
                <span>Send WhatsApp Parking Alert</span>
              </a>
            )}

            {emergencyNumber && (
              <a
                href={`tel:${emergencyNumber}`}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#0E9488]/30 bg-[#E3F7F5] px-4 py-3 text-sm font-semibold text-[#075F58] transition-colors hover:bg-[#d2f1ee]"
              >
                <PhoneCall className="h-4 w-4 text-[#0B7A72]" />
                <span>Emergency Contact</span>
              </a>
            )}

            <ShareProfileButton
              businessName={title}
              slug={slug}
              className="w-full rounded-xl border-[#CDD3D5] py-3 font-semibold text-[#0E1113] hover:bg-[#F5F7F7]"
            />
          </div>
        </section>

        {profile.parking_note && (
          <section className="rounded-2xl border border-[#E3E7E8] bg-white p-5 shadow-sm">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E1113]">
              <AlertCircle className="h-4 w-4 text-[#0B7A72]" />
              <span>Owner Note</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3E474B]">
              {profile.parking_note}
            </p>
          </section>
        )}

        <div className="rounded-xl border border-[#262C2F] bg-[#0B0D0E] px-4 py-3.5 text-center text-xs text-[#CDD3D5]">
          Smart Vehicle Parking QR by{" "}
          <span className="font-semibold text-[#3DD6C8]">
            Syncura Solutions
          </span>
        </div>
      </div>
    </div>
  );
}
