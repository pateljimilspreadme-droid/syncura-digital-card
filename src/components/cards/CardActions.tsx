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
          href: directionsUrl,
          icon: MapPin,
          external: true,
        }
      : null,
    profile.public_email
      ? {
          label: "Email",
          href: `mailto:${profile.public_email}`,
          icon: Mail,
          external: false,
        }
      : null,
    profile.website
      ? {
          label: "Website",
          href: profile.website,
          icon: Globe,
          external: true,
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    href: string;
    icon: typeof Mail;
    external: boolean;
  }[];

  return (
    <div className="space-y-2.5">
      {hasPrimary && (
        <div
          className={`grid grid-cols-1 gap-2.5 ${telNumber && waNumber ? "sm:grid-cols-2" : ""}`}
        >
          {telNumber && (
            <a
              href={`tel:${telNumber}`}
              className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-white transition-colors ${theme.primaryBtnBg}`}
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
              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      )}

      {secondaryActions.length > 0 && (
        <div
          className={`grid gap-2.5 ${
            secondaryActions.length === 1
              ? "grid-cols-1"
              : secondaryActions.length === 2
                ? "grid-cols-2"
                : "grid-cols-3"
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
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Icon className={`h-4 w-4 ${theme.iconText}`} />
                <span>{action.label}</span>
              </a>
            );
          })}
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-2.5 ${!isPreview ? "sm:grid-cols-2" : ""}`}
      >
        {!isPreview && (
          <a
            href={`/api/cards/${slug}/vcard`}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
          >
            <Download className="h-4 w-4 text-slate-700" />
            <span>Save Contact</span>
          </a>
        )}
        <ShareProfileButton businessName={businessName} slug={slug} />
      </div>
    </div>
  );
}
