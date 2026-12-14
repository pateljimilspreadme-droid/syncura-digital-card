import {
  Download,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { CardTheme } from "@/components/cards/cardTheme";
import { ShareProfileButton } from "@/components/cards/ShareProfileButton";
import type { CardProfileData } from "@/types/database";

interface CardActionsProps {
  slug: string;
  businessName: string;
  profile: CardProfileData;
  theme: CardTheme;
  isPreview?: boolean;
}

function sanitizePhoneForTel(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function sanitizePhoneForWhatsapp(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function CardActions({
  slug,
  businessName,
  profile,
  theme,
  isPreview = false,
}: CardActionsProps) {
  const telNumber = profile.public_phone
    ? sanitizePhoneForTel(profile.public_phone)
    : "";
  const waNumber = profile.whatsapp
    ? sanitizePhoneForWhatsapp(profile.whatsapp)
    : "";
  const directionsUrl = profile.google_maps_url
    ? profile.google_maps_url
    : profile.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address)}`
      : "";

  const hasPrimary = Boolean(telNumber || waNumber);
  const secondaryActions = [
    directionsUrl
      ? {
          label: "Directions",
          sublabel: "Open in Google Maps",
          href: directionsUrl,
          icon: MapPin,
          external: true,
        }
      : null,
    profile.public_email
      ? {
          label: "Email",
          sublabel: "Send an email",
          href: `mailto:${profile.public_email}`,
          icon: Mail,
          external: false,
        }
      : null,
    profile.website
      ? {
          label: "Website",
          sublabel: "Visit official site",
          href: profile.website,
          icon: Globe,
          external: true,
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    sublabel: string;
    href: string;
    icon: typeof Mail;
    external: boolean;
  }[];

  return (
    <div className="space-y-3">
      {hasPrimary && (
        <div
          className={`grid grid-cols-1 gap-3 ${telNumber && waNumber ? "sm:grid-cols-2" : ""}`}
        >
          {telNumber && (
            <a
              href={`tel:${telNumber}`}
              className={`inline-flex items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 ${theme.primaryBtnBg}`}
            >
              <Phone className="h-4 w-4" />
              <span>Call Now</span>
            </a>
          )}
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      )}

      {secondaryActions.length > 0 && (
        <div
          className={`grid gap-3 ${
            secondaryActions.length === 1
              ? "grid-cols-1"
              : secondaryActions.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-3"
          }`}
        >
          {secondaryActions.map((action) => {
            const Icon = action.icon;
            return (
              <a
                key={action.label}
                href={action.href}
                target={action.external ? "_blank" : undefined}
                rel={action.external ? "noopener noreferrer" : undefined}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-xs"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.iconBg} ${theme.iconText}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {action.label}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {action.sublabel}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-3 ${!isPreview ? "sm:grid-cols-2" : ""}`}
      >
        {!isPreview && (
          <a
            href={`/api/cards/${slug}/vcard`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-700" />
            <span>Save Contact (.vcf)</span>
          </a>
        )}
        <ShareProfileButton
          businessName={businessName}
          slug={slug}
          className="rounded-xl py-3 font-semibold"
        />
      </div>
    </div>
  );
}
