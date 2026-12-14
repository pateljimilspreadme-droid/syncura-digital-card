import { Check } from "lucide-react";
import { CardActions } from "@/components/cards/CardActions";
import { CardContactDetails } from "@/components/cards/CardContactDetails";
import { CardGallery } from "@/components/cards/CardGallery";
import { getCardTheme } from "@/components/cards/cardTheme";
import { VisitingCardSwitcher } from "@/components/cards/VisitingCardSwitcher";
import { getPublicMediaUrl } from "@/lib/supabase/storage";
import type { CardMedia, CardProfileData } from "@/types/database";

interface TemplateProps {
  slug: string;
  profile: CardProfileData;
  media: CardMedia[];
  isPreview?: boolean;
}

export function PgTemplate({
  slug,
  profile,
  media,
  isPreview = false,
}: TemplateProps) {
  const theme = getCardTheme("pg");
  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");
  const businessName = profile.business_name || "PG / Accommodation";
  const facilities = profile.facilities ?? [];
  const roomTypes = profile.room_types ?? [];

  return (
    <div className="space-y-6">
      <VisitingCardSwitcher
        theme={theme}
        businessName={businessName}
        profile={profile}
        logoUrl={logo ? getPublicMediaUrl(logo.image_path) : null}
        coverUrl={cover ? getPublicMediaUrl(cover.image_path) : null}
        actionsSlot={
          <CardActions
            slug={slug}
            businessName={businessName}
            profile={profile}
            theme={theme}
            isPreview={isPreview}
          />
        }
      />

      <div className="animate-card-up animate-delay-3 mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
        {profile.description && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Property Overview
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.description}
            </p>
          </section>
        )}

        {facilities.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Available Facilities
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {facilities.map((facility) => (
                <li
                  key={facility}
                  className="flex items-center gap-2 text-sm text-slate-700"
                >
                  <Check className={`h-4 w-4 shrink-0 ${theme.iconText}`} />
                  <span>{facility}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {roomTypes.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Room Types
            </h2>
            <div className="mt-3 divide-y divide-slate-100">
              {roomTypes.map((room, index) => (
                <div
                  key={`${room.type}-${index}`}
                  className="py-2.5 first:pt-0 last:pb-0"
                >
                  <p className="text-sm font-medium text-slate-900">
                    {room.type}
                  </p>
                  {room.details && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {room.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {profile.accommodation_details && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Accommodation Details
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.accommodation_details}
            </p>
          </section>
        )}

        {profile.rules && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Rules & Important Information
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.rules}
            </p>
          </section>
        )}

        <CardContactDetails profile={profile} theme={theme} />
        <CardGallery title="Property Gallery" items={gallery} />
      </div>
    </div>
  );
}
