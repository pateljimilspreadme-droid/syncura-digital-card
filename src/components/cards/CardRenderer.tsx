import { ParkingTemplate } from "@/components/cards/ParkingTemplate";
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
    <div className="w-full">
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
      ) : templateKey === "parking" ? (
        <ParkingTemplate
          slug={slug}
          profile={profile}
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

      {/* The parking template has its own Syncura footer. */}
      {templateKey !== "parking" && (
        <footer className="mt-10 border-t border-slate-200 bg-white py-6 text-center">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="text-xs font-semibold text-slate-700">{businessName}</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Powered by Syncura Digital Card
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
