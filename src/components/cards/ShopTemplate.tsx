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

export function ShopTemplate({
  slug,
  profile,
  media,
  isPreview = false,
}: TemplateProps) {
  const theme = getCardTheme("shop");
  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");
  const businessName = profile.business_name || "Shop Profile";
  const products = profile.products ?? [];
  const services = profile.services ?? [];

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
              About {businessName}
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.description}
            </p>
          </section>
        )}

        {products.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Products & Categories
            </h2>
            <div className="mt-3.5 divide-y divide-slate-100">
              {products.map((product, index) => (
                <div
                  key={`${product.name}-${index}`}
                  className="py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {product.name}
                      </p>
                      {product.category && (
                        <p className="text-xs text-slate-500">
                          {product.category}
                        </p>
                      )}
                    </div>
                    {product.price && (
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 text-xs font-medium ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                      >
                        {product.price}
                      </span>
                    )}
                  </div>
                  {product.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {product.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {services.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Services
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {services.map((service) => (
                <span
                  key={service}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {service}
                </span>
              ))}
            </div>
          </section>
        )}

        <CardContactDetails profile={profile} theme={theme} />
        <CardGallery title="Shop Gallery" items={gallery} />
      </div>
    </div>
  );
}
