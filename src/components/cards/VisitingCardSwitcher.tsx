"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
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
  const [side, setSide] = useState<"front" | "back">("front");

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
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Cover photo (clearly visible) or clean solid brand header band */}
      {coverUrl ? (
        <div className="relative h-44 w-full bg-slate-100 sm:h-52">
          <Image
            src={coverUrl}
            alt={`${businessName} cover`}
            fill
            sizes="(max-width: 640px) 100vw, 600px"
            className="object-cover"
            priority
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent" />
        </div>
      ) : (
        <div className={`h-16 w-full ${theme.headerBandBg}`} />
      )}

      {/* Top brand accent bar */}
      <div className={`h-1 w-full ${theme.accentBarBg}`} />

      <div className="p-5 sm:p-6">
        {/* Card header row: Category tag + Front/Back switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
          >
            {theme.categoryLabel}
          </span>

          <div
            role="tablist"
            aria-label="Visiting card view"
            className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={side === "front"}
              onClick={() => setSide("front")}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                side === "front"
                  ? theme.activeTabBg
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={side === "back"}
              onClick={() => setSide("back")}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                side === "back"
                  ? theme.activeTabBg
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Back
            </button>
          </div>
        </div>

        {/* Front / Back Card Surface */}
        {side === "front" ? (
          <div className="mt-4">
            <div className="flex items-start gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 sm:h-[72px] sm:w-[72px]">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={`${businessName} logo`}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                ) : (
                  <FallbackIcon className="h-7 w-7 text-slate-400" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  {businessName}
                </h1>
                {profile.owner_name && (
                  <p className="mt-0.5 text-sm font-medium text-slate-700">
                    {profile.owner_name}
                  </p>
                )}
                {profile.tagline && (
                  <p className="mt-1 text-sm text-slate-600">
                    {profile.tagline}
                  </p>
                )}
              </div>
            </div>

            {(profile.opening_hours || profile.address) && (
              <div className="mt-4 flex flex-col gap-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                {profile.opening_hours && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className={`h-3.5 w-3.5 shrink-0 ${theme.iconText}`} />
                    <span>{profile.opening_hours}</span>
                  </span>
                )}
                {profile.address && (
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.iconText}`}
                    />
                    <span className="line-clamp-2">{profile.address}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <p className="text-sm font-semibold text-slate-900">
                {businessName}
              </p>
              {profile.owner_name && (
                <p className="text-xs font-medium text-slate-600">
                  {profile.owner_name}
                </p>
              )}
            </div>

            {backEntries.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                Contact details will appear here once added.
              </p>
            ) : (
              <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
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
        )}

        {/* Prominent Quick Actions */}
        <div className="mt-5 border-t border-slate-100 pt-5">{actionsSlot}</div>
      </div>
    </section>
  );
}
