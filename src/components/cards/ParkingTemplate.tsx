import {
  AlertCircle,
  Car,
  MessageCircle,
  Phone,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { getCardTheme } from "@/components/cards/cardTheme";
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

export function ParkingTemplate({
  slug,
  profile,
}: ParkingTemplateProps) {
  const theme = getCardTheme("parking", profile.theme_color);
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
    <div className="space-y-6">
      {/* Syncura Solutions Branded Hero */}
      <section className={`${theme.heroBg} border-b border-black/10 text-white`}>
        <div className="animate-card-up mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Syncura Solutions · Smart Vehicle QR</span>
          </div>

          <div className="mt-5 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white sm:h-16 sm:w-16">
              <Car className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
              {profile.vehicle_number && (
                <div className="mt-2 inline-flex items-center rounded-md border border-white/25 bg-white px-3 py-1 font-mono text-sm font-bold tracking-wider text-slate-900">
                  {profile.vehicle_number}
                </div>
              )}
              {profile.vehicle_model && (
                <p className="mt-2 text-sm text-white/85">
                  {profile.vehicle_model}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="animate-card-up animate-delay-1 mx-auto max-w-2xl space-y-5 px-4 sm:px-6">
        {/* Instant Contact Actions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Contact Vehicle Owner
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Need the car moved or reporting an issue? Reach the owner
            directly.
          </p>

          <div className="mt-4 space-y-3">
            {telNumber && (
              <a
                href={`tel:${telNumber}`}
                className={`flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 ${theme.primaryBtnBg}`}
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
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-4 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send WhatsApp Parking Alert</span>
              </a>
            )}

            {emergencyNumber && (
              <a
                href={`tel:${emergencyNumber}`}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
              >
                <PhoneCall className="h-4 w-4 text-amber-700" />
                <span>Emergency Contact</span>
              </a>
            )}

            <ShareProfileButton
              businessName={title}
              slug={slug}
              className="w-full rounded-xl py-3 font-semibold"
            />
          </div>
        </section>

        {profile.parking_note && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <AlertCircle className={`h-4 w-4 ${theme.iconText}`} />
              <span>Owner Note</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {profile.parking_note}
            </p>
          </section>
        )}

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500">
          Smart Vehicle Parking QR by{" "}
          <span className="font-semibold text-slate-800">
            Syncura Solutions
          </span>
        </div>
      </div>
    </div>
  );
}
