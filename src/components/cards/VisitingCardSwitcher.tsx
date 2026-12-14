import Image from "next/image";
import type { ReactNode } from "react";
import {
  BedDouble,
  Building2,
  Clock,
  Download,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";
import type { CardTheme } from "@/components/cards/cardTheme";
import type { CardProfileData } from "@/types/database";

interface VisitingCardSwitcherProps {
  slug: string;
  theme: CardTheme;
  businessName: string;
  profile: CardProfileData;
  logoUrl: string | null;
  coverUrl: string | null;
  actionsSlot: ReactNode;
  isPreview?: boolean;
}

export function VisitingCardSwitcher({
  slug,
  theme,
  businessName,
  profile,
  logoUrl,
  coverUrl,
  actionsSlot,
  isPreview = false,
}: VisitingCardSwitcherProps) {
  const FallbackIcon =
    theme.key === "shop"
      ? Store
      : theme.key === "pg"
        ? BedDouble
        : Building2;

  const telNumber = profile.public_phone
    ? profile.public_phone.replace(/[^\d+]/g, "")
    : "";
  const waNumber = profile.whatsapp ? profile.whatsapp.replace(/\D/g, "") : "";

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
      {/* Executive Full-Width Branded Hero */}
      <section className={`${theme.heroBg} border-b border-black/10 text-white`}>
        <div className="animate-card-up mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
            <span>{theme.categoryLabel}</span>
            <span className="text-white/40">•</span>
            <span>Digital Visiting Card</span>
          </div>

          <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/25 bg-white shadow-sm sm:h-20 sm:w-20">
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
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                    {profile.tagline}
                  </p>
                )}
                {profile.opening_hours && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded bg-black/15 px-2.5 py-1 text-xs font-medium text-white/90">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{profile.opening_hours}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Hero Primary CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
              {telNumber && (
                <a
                  href={`tel:${telNumber}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition-colors hover:bg-slate-100"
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
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              )}
              {!isPreview && (
                <a
                  href={`/api/cards/${slug}/vcard`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/30"
                >
                  <Download className="h-4 w-4" />
                  <span>Save Contact</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
        {/* Front & Back Visiting Card Presentation */}
        <section className="animate-card-up animate-delay-1 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Front Card */}
          <div className="flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className={`h-2 w-full ${theme.accentBarBg}`} />
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Front
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                  >
                    {theme.categoryLabel}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-xs">
                    {logoUrl ? (
                      <Image
                        src={logoUrl}
                        alt={`${businessName} logo`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <FallbackIcon className="h-7 w-7 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                      {businessName}
                    </p>
                    {profile.owner_name && (
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {profile.owner_name}
                      </p>
                    )}
                    {profile.tagline && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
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
                  <span className="leading-relaxed">{profile.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Back Card */}
          <div className="flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className={`h-2 w-full ${theme.accentBarBg}`} />
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Back
                  </span>
                  <span className="text-xs font-semibold text-slate-200">
                    {businessName}
                  </span>
                </div>

                {backEntries.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    Business contact details will appear here once updated.
                  </p>
                ) : (
                  <dl className="mt-4 grid grid-cols-1 gap-3.5 text-xs sm:grid-cols-2">
                    {backEntries.map((entry) => {
                      const Icon = entry.icon;
                      return (
                        <div key={entry.label} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-800 text-slate-300">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              {entry.label}
                            </dt>
                            <dd className="mt-0.5 break-words text-slate-100">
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
          <section className="animate-card-up animate-delay-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-52 w-full bg-slate-100 sm:h-72">
              <Image
                src={coverUrl}
                alt={`${businessName} showcase`}
                fill
                sizes="(max-width: 640px) 100vw, 960px"
                className="object-cover"
                priority
              />
            </div>
          </section>
        )}

        {/* Quick Actions Card */}
        <section className="animate-card-up animate-delay-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Quick Actions
            </h2>
            <span className="text-xs text-slate-400">Tap to connect</span>
          </div>
          {actionsSlot}
        </section>
      </div>
    </div>
  );
}
