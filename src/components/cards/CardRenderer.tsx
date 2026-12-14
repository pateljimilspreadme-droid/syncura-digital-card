import { PgTemplate } from "@/components/cards/PgTemplate";
import { ProfessionalTemplate } from "@/components/cards/ProfessionalTemplate";
import { ShopTemplate } from "@/components/cards/ShopTemplate";
import type { CardMedia, CardProfileData } from "@/types/database";

interface CardRendererProps {
  slug: string;
  templateKey: string;
  profile: CardProfileData;
  media: CardMedia[];
  isPreview?: boolean;
}

export function CardRenderer({
  slug,
  templateKey,
  profile,
  media,
  isPreview = false,
}: CardRendererProps) {
  const businessName = profile.business_name || "Digital Visiting Card";

  return (
    <div className="mx-auto w-full max-w-xl">
      {templateKey === "shop" ? (
        <ShopTemplate
          slug={slug}
          profile={profile}
          media={media}
          isPreview={isPreview}
        />
      ) : templateKey === "pg" ? (
        <PgTemplate
          slug={slug}
          profile={profile}
          media={media}
          isPreview={isPreview}
        />
      ) : (
        <ProfessionalTemplate
          slug={slug}
          profile={profile}
          media={media}
          isPreview={isPreview}
        />
      )}

      <footer className="mt-8 border-t border-slate-200 pt-5 text-center">
        <p className="text-xs font-medium text-slate-600">{businessName}</p>
        <p className="mt-1 text-[11px] text-slate-400">
          Powered by Syncura Digital Card
        </p>
      </footer>
    </div>
  );
}
