import Image from "next/image";
import { getPublicMediaUrl } from "@/lib/supabase/storage";
import type { CardMedia } from "@/types/database";

interface CardGalleryProps {
  title?: string;
  items: CardMedia[];
}

export function CardGallery({ title = "Gallery", items }: CardGalleryProps) {
  if (items.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
        <span className="text-xs text-slate-500">{items.length} photos</span>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
          >
            <Image
              src={getPublicMediaUrl(item.image_path)}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, 200px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
