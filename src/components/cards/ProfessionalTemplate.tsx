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

export function ProfessionalTemplate({
  slug,
  profile,
  media,
  isPreview = false,
}: TemplateProps) {
  const theme = getCardTheme("professional");
  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");
  const businessName = profile.business_name || "Business Profile";

  return (
    <div className="space-y-4">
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

      {profile.description && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            About
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {profile.description}
          </p>
        </section>
      )}

      <CardContactDetails profile={profile} theme={theme} />
      <CardGallery title="Gallery" items={gallery} />
    </div>
  );
}
