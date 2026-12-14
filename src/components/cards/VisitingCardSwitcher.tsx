import Image from "next/image";
import type { ReactNode } from "react";
import {
  BedDouble,
  Building2,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import type { CardTheme } from "@/components/cards/cardTheme";
import type { CardProfileData } from "@/types/database";

interface VisitingCardSwitcherProps {
  theme: CardTheme;
  businessName: string;
  profile: CardProfileData;
  logoUrl: string | null;
  coverUrl: string | null;
  actionsSlot: ReactNode;
}

export function VisitingCardSwitcher({
  theme,
  businessName,
  profile,
  logoUrl,
  coverUrl,
  actionsSlot,
}: VisitingCardSwitcherProps) {
  const FallbackIcon =
    theme.key === "shop"
      ? Store
      : theme.key === "pg"
        ? BedDouble
        : Building2;

  const backEntries = [
    profile.public_phone
      ? { icon: Phone, label: "Phone", value: profile.public_phone }
      : null,
    profile.whatsapp
      ? { icon: Phone, label: "WhatsApp", value: profile.whatsapp }
      : null,
    profile.public_email
      ? { icon: Mail, label: "Email", value: profile.public_email }
      : null,
    profile.website
      ? { icon: Globe, label: "Website", value: profile.website }
      : null,
    profile.opening_hours
      ? { icon: Clock, label: "Hours", value: profile.opening_hours }
      : null,
    profile.address
      ? { icon: MapPin, label: "Address", value: profile.address }
      : null,
  ].filter(Boolean) as {
    icon: typeof Phone;
    label: string;
    value: string;
  }[];

  return (
    <div className="space-y-6">
      {/* Full-Width Branded Hero Banner (inspired by corporate digital card layout) */}
      <section className={`${theme.heroBg} text-white`}>
        <div className="animate-card-up mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="inline-flex items-center gap-2 rounded bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
            <span>{theme.categoryLabel}</span>
            <span className="text-white/50">/</span>
            <span>Digital Business Card</span>
          </div>

          <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white sm:h-20 sm:w-20">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={`${businessName} logo`}
                    fill
                    sizes="80px"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <FallbackIcon className="h-8 w-8 text-slate-400" />
                )}
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  {businessName}
                </h1>
                {profile.owner_name && (
                  <p className="mt-1 text-sm font-medium text-white/90 sm:text-base">
                    {profile.owner_name}
                  </p>
                )}
                {profile.tagline && (
                  <p className="mt-1 text-sm text-white/80 sm:text-base">
                    {profile.tagline}
                  </p>
                )}
                {profile.opening_hours && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-white/80">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{profile.opening_hours}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
        {/* Front & Back Visiting Card Presentation (side-by-side on desktop) */}
        <section className="animate-card-up animate-delay-1 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Front Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow duration-200 hover:shadow-md">
            <div className={`h-1.5 w-full ${theme.accentBarBg}`} />
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Front
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                  >
                    {theme.categoryLabel}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {logoUrl ? (
                      <Image
                        src={logoUrl}
                        alt={`${businessName} logo`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <FallbackIcon className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold tracking-tight text-slate-900">
                      {businessName}
                    </p>
                    {profile.owner_name && (
                      <p className="text-xs font-medium text-slate-600">
                        {profile.owner_name}
                      </p>
                    )}
                    {profile.tagline && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {profile.tagline}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {profile.address && (
                <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                  <MapPin
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.iconText}`}
                  />
                  <span>{profile.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Back Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow duration-200 hover:shadow-md">
            <div className={`h-1.5 w-full ${theme.accentBarBg}`} />
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Back
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {businessName}
                  </span>
                </div>

                {backEntries.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    Business details will appear here once updated.
                  </p>
                ) : (
                  <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    {backEntries.map((entry) => {
                      const Icon = entry.icon;
                      return (
                        <div key={entry.label} className="flex items-start gap-2">
                          <Icon
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.iconText}`}
                          />
                          <div className="min-w-0">
                            <dt className="font-medium text-slate-500">
                              {entry.label}
                            </dt>
                            <dd className="break-words text-slate-800">
                              {entry.value}
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Cover Photo Banner (if uploaded) */}
        {coverUrl && (
          <section className="animate-card-up animate-delay-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="relative h-48 w-full bg-slate-100 sm:h-64">
              <Image
                src={coverUrl}
                alt={`${businessName} storefront`}
                fill
                sizes="(max-width: 640px) 100vw, 960px"
                className="object-cover"
                priority
              />
            </div>
          </section>
        )}

        {/* Quick Actions Card */}
        <section className="animate-card-up animate-delay-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="mb-4 text-sm font-semibold tracking-tight text-slate-900">
            Quick Actions
          </h2>
          {actionsSlot}
        </section>
      </div>
    </div>
  );
}
