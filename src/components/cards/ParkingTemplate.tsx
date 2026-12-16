import Image from "next/image";
import {
  ArrowUpRight,
  Car,
  Globe,
  Info,
  MessageCircle,
  Phone,
  PhoneCall,
} from "lucide-react";
import { ShareProfileButton } from "@/components/cards/ShareProfileButton";
import { SYNCURA_BRAND } from "@/lib/brand";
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

const BUTTON =
  "flex min-h-14 w-full items-center justify-center gap-2.5 rounded-xl px-4 py-2 text-center text-[15px] font-semibold transition-[background-color,transform] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E9488]";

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

  const note = profile.parking_note?.trim();
  const { websiteUrl, contactUrl } = SYNCURA_BRAND;
  const websiteLabel = websiteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div className="bg-[#F5F7F7] text-[#0E1113]">
      {/* Vehicle identity */}
      <header className="bg-[#0B0D0E] px-4 pt-5 pb-16 text-white">
        <div className="mx-auto max-w-lg">
          <div className="flex items-center justify-between gap-3 border-b border-[#2A3134] pb-4">
            <div className="flex items-center gap-2.5">
              <Image
                src="/syncura-logo.png"
                alt=""
                width={36}
                height={36}
                className="rounded-lg ring-1 ring-[#2A3134]"
              />
              <p className="leading-none">
                <span className="block text-sm font-extrabold tracking-wide">
                  SYNCURA
                </span>
                <span className="mt-1 block text-[9px] font-semibold tracking-[0.3em] text-[#3DD6C8]">
                  SOLUTIONS
                </span>
              </p>
            </div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#0E9488]/50 px-3 py-1.5 text-[11px] font-semibold text-[#3DD6C8]">
              <Car aria-hidden="true" className="h-3.5 w-3.5" />
              Smart Vehicle QR
            </p>
          </div>

          <div className="animate-card-up pt-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#2A3134] bg-[#15191B] text-[#3DD6C8]">
              <Car aria-hidden="true" className="h-7 w-7" />
            </span>
            <h1 className="mt-3 text-xl font-bold tracking-tight break-words">
              {title}
            </h1>
            {profile.vehicle_model && (
              <p className="mt-1 text-sm text-[#CDD3D5]">
                {profile.vehicle_model}
              </p>
            )}
            {profile.vehicle_number && (
              <p className="mx-auto mt-4 inline-flex max-w-full overflow-hidden rounded-lg border-2 border-[#CDD3D5] bg-white">
                <span aria-hidden="true" className="w-3 shrink-0 bg-[#0B7A72]" />
                <span className="px-4 py-2 font-mono text-2xl font-extrabold tracking-[0.08em] break-all text-[#0E1113] sm:text-3xl">
                  {profile.vehicle_number}
                </span>
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg space-y-4 px-4 pb-8">
        {/* Contact actions */}
        <section className="animate-card-up animate-delay-1 relative -mt-9 rounded-2xl border border-[#E3E7E8] bg-white p-5 shadow-lg shadow-[#0E1113]/5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight">
            Contact Vehicle Owner
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#5F696D]">
            Need the car moved or reporting an issue? Reach the owner directly.
          </p>

          <div className="mt-5 space-y-3">
            {telNumber && (
              <a
                href={`tel:${telNumber}`}
                className={`${BUTTON} bg-[#0B7A72] text-white hover:bg-[#075F58]`}
              >
                <Phone aria-hidden="true" className="h-5 w-5" />
                <span>Call Vehicle Owner</span>
              </a>
            )}

            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BUTTON} bg-[#0E1113] text-white hover:bg-[#2A3134]`}
              >
                <MessageCircle
                  aria-hidden="true"
                  className="h-5 w-5 text-[#3DD6C8]"
                />
                <span>Send WhatsApp Parking Alert</span>
              </a>
            )}

            {emergencyNumber && (
              <a
                href={`tel:${emergencyNumber}`}
                className={`${BUTTON} border-2 border-[#0B7A72] bg-[#E3F7F5] text-[#075F58] hover:bg-[#d2f1ee]`}
              >
                <PhoneCall aria-hidden="true" className="h-5 w-5" />
                <span>Emergency Contact</span>
              </a>
            )}

            <ShareProfileButton
              businessName={title}
              slug={slug}
              className="min-h-14 w-full rounded-xl border-[#CDD3D5] text-[15px] font-semibold active:scale-[0.98] [&_svg]:h-5 [&_svg]:w-5"
            />
          </div>
        </section>

        {note && (
          <section className="flex gap-3 rounded-2xl border border-[#E3E7E8] bg-white p-5">
            <Info
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-[#0B7A72]"
            />
            <div className="min-w-0">
              <h2 className="text-xs font-bold tracking-widest text-[#5F696D] uppercase">
                Owner Note
              </h2>
              <p className="mt-1.5 text-[15px] leading-relaxed break-words whitespace-pre-line text-[#3E474B]">
                {note}
              </p>
            </div>
          </section>
        )}

        {/* Syncura parking tag offer */}
        <section className="rounded-2xl bg-[#15191B] p-6 text-center text-white">
          <h2 className="text-lg leading-snug font-bold text-balance">
            Want a Custom QR Parking Sticker for Your Vehicle?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-pretty text-[#CDD3D5]">
            Get your own personalized digital parking tag with instant vehicle
            owner contact features.
          </p>
          {contactUrl && (
            <a
              href={contactUrl}
              {...(contactUrl.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className={`${BUTTON} mt-5 bg-[#3DD6C8] text-[#0B0D0E] hover:bg-white`}
            >
              <span>Contact Syncura Solutions</span>
              <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
            </a>
          )}
        </section>
      </div>

      <footer className="border-t-2 border-[#0B7A72] bg-[#0B0D0E] px-4 py-6 text-center">
        <p className="text-xs font-extrabold tracking-[0.2em] text-white">
          SYNCURA <span className="text-[#3DD6C8]">SOLUTIONS</span>
        </p>
        <p className="mt-1.5 text-xs text-[#CDD3D5]">
          Smart Vehicle QR Technology
        </p>
        {websiteUrl && (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium break-all text-[#3DD6C8] underline-offset-4 hover:underline"
          >
            <Globe aria-hidden="true" className="h-4 w-4 shrink-0" />
            {websiteLabel}
          </a>
        )}
      </footer>
    </div>
  );
}
