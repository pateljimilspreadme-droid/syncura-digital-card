import { Check, UtensilsCrossed } from "lucide-react";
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
  const theme = getCardTheme("pg", profile.theme_color);
  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");
  const businessName = profile.business_name || "PG / Accommodation";
  const facilities = profile.facilities ?? [];
  const roomTypes = profile.room_types ?? [];
  const weeklyMenu = (profile.weekly_menu ?? []).filter(
    (m) => m.breakfast || m.lunch || m.dinner
  );

  return (
    <div className="space-y-6">
      <VisitingCardSwitcher
        slug={slug}
        theme={theme}
        businessName={businessName}
        profile={profile}
        logoUrl={logo ? getPublicMediaUrl(logo.image_path) : null}
        coverUrl={cover ? getPublicMediaUrl(cover.image_path) : null}
        isPreview={isPreview}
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
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Property Overview
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.description}
            </p>
          </section>
        )}

        {facilities.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Available Facilities
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {facilities.map((facility) => (
                <li
                  key={facility}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-800 sm:text-sm"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${theme.iconBg} ${theme.iconText}`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{facility}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {roomTypes.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Room Types
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {roomTypes.map((room, index) => (
                <div
                  key={`${room.type}-${index}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {room.type}
                  </p>
                  {room.details && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {room.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {profile.accommodation_details && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Accommodation Details
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.accommodation_details}
            </p>
          </section>
        )}

        {weeklyMenu.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900">
                <UtensilsCrossed className={`h-4 w-4 ${theme.iconText}`} />
                <span>Weekly Food Menu</span>
              </h2>
              <span className="text-xs text-slate-400">
                {weeklyMenu.length} days
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/40">
              {weeklyMenu.map((item) => (
                <div
                  key={item.day}
                  className="grid grid-cols-1 gap-2 p-3.5 sm:grid-cols-4 sm:items-start sm:gap-4"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {item.day}
                  </p>
                  {item.breakfast && (
                    <div className="text-xs">
                      <span className="font-semibold uppercase tracking-wide text-slate-400">
                        Breakfast
                      </span>
                      <p className="mt-0.5 text-slate-700">{item.breakfast}</p>
                    </div>
                  )}
                  {item.lunch && (
                    <div className="text-xs">
                      <span className="font-semibold uppercase tracking-wide text-slate-400">
                        Lunch
                      </span>
                      <p className="mt-0.5 text-slate-700">{item.lunch}</p>
                    </div>
                  )}
                  {item.dinner && (
                    <div className="text-xs">
                      <span className="font-semibold uppercase tracking-wide text-slate-400">
                        Dinner
                      </span>
                      <p className="mt-0.5 text-slate-700">{item.dinner}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {profile.rules && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Rules & Important Information
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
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
