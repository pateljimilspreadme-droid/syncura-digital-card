import {
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { CardTheme } from "@/components/cards/cardTheme";
import type { CardProfileData } from "@/types/database";

interface CardContactDetailsProps {
  profile: CardProfileData;
  theme: CardTheme;
}

export function CardContactDetails({
  profile,
  theme,
}: CardContactDetailsProps) {
  const hasAnyDetail = Boolean(
    profile.opening_hours ||
      profile.address ||
      profile.public_phone ||
      profile.public_email ||
      profile.website ||
      profile.instagram_url ||
      profile.facebook_url
  );

  if (!hasAnyDetail) return null;

  const mapsUrl = profile.google_maps_url
    ? profile.google_maps_url
    : profile.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address)}`
      : "";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold tracking-tight text-slate-900">
        Contact & Business Details
      </h2>

      <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        {profile.opening_hours && (
          <div className="flex items-start gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${theme.iconBg} ${theme.iconText}`}
            >
              <Clock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">
                Opening Hours
              </dt>
              <dd className="mt-0.5 text-slate-800">{profile.opening_hours}</dd>
            </div>
          </div>
        )}

        {profile.address && (
          <div className="flex items-start gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${theme.iconBg} ${theme.iconText}`}
            >
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Address</dt>
              <dd className="mt-0.5 whitespace-pre-line text-slate-800">
                {profile.address}
              </dd>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-1 inline-flex items-center gap-1 text-xs font-medium hover:underline ${theme.iconText}`}
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        )}

        {profile.public_phone && (
          <div className="flex items-start gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${theme.iconBg} ${theme.iconText}`}
            >
              <Phone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Phone</dt>
              <dd className="mt-0.5">
                <a
                  href={`tel:${profile.public_phone.replace(/[^\d+]/g, "")}`}
                  className="text-slate-900 hover:underline"
                >
                  {profile.public_phone}
                </a>
              </dd>
            </div>
          </div>
        )}

        {profile.public_email && (
          <div className="flex items-start gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${theme.iconBg} ${theme.iconText}`}
            >
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-0.5 break-all">
                <a
                  href={`mailto:${profile.public_email}`}
                  className="text-slate-900 hover:underline"
                >
                  {profile.public_email}
                </a>
              </dd>
            </div>
          </div>
        )}

        {profile.website && (
          <div className="flex items-start gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${theme.iconBg} ${theme.iconText}`}
            >
              <Globe className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Website</dt>
              <dd className="mt-0.5 break-all">
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900"
                >
                  {profile.website}
                </a>
              </dd>
            </div>
          </div>
        )}
      </dl>

      {(profile.instagram_url || profile.facebook_url) && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {profile.instagram_url && (
            <a
              href={profile.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Instagram
            </a>
          )}
          {profile.facebook_url && (
            <a
              href={profile.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Facebook
            </a>
          )}
        </div>
      )}
    </section>
  );
}
