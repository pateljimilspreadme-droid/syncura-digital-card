import { CardActions } from "@/components/cards/CardActions";
import { CardContactDetails } from "@/components/cards/CardContactDetails";
import { CardGallery } from "@/components/cards/CardGallery";
import { getCardTheme } from "@/components/cards/cardTheme";
import { VisitingCardSwitcher } from "@/components/cards/VisitingCardSwitcher";
import { getPublicMediaUrl } from "@/lib/supabase/storage";
import type {
  CardMedia,
  CardProfileData,
  ShopProductItem,
} from "@/types/database";

interface TemplateProps {
  slug: string;
  profile: CardProfileData;
  media: CardMedia[];
  isPreview?: boolean;
}

function groupProductsByCategory(products: ShopProductItem[]): {
  hasCategories: boolean;
  groups: { category: string; items: ShopProductItem[] }[];
} {
  const hasCategories = products.some((p) => Boolean(p.category?.trim()));
  if (!hasCategories) {
    return {
      hasCategories: false,
      groups: [{ category: "Items", items: products }],
    };
  }

  const map = new Map<string, ShopProductItem[]>();
  for (const item of products) {
    const key = item.category?.trim() || "Other Items";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }

  return {
    hasCategories: true,
    groups: Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    })),
  };
}

export function ShopTemplate({
  slug,
  profile,
  media,
  isPreview = false,
}: TemplateProps) {
  const theme = getCardTheme("shop", profile.theme_color);
  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");
  const businessName = profile.business_name || "Shop Profile";
  const products = profile.products ?? [];
  const services = profile.services ?? [];
  const { hasCategories, groups } = groupProductsByCategory(products);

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
              About {businessName}
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.description}
            </p>
          </section>
        )}

        {products.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Products & Price List
              </h2>
              <span className="text-xs text-slate-400">
                {products.length} items
              </span>
            </div>

            <div className="mt-4 space-y-6">
              {groups.map((group) => (
                <div key={group.category}>
                  {hasCategories && (
                    <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        {group.category}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {group.items.length}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {group.items.map((product, index) => (
                      <div
                        key={`${product.name}-${index}`}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition-colors hover:border-slate-300 hover:bg-white"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {product.name}
                          </p>
                          {product.description && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {product.description}
                            </p>
                          )}
                        </div>
                        {product.price && (
                          <span
                            className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-bold ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                          >
                            {product.price}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {services.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Services
            </h2>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {services.map((service) => (
                <span
                  key={service}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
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
