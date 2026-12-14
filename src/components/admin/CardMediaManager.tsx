"use client";

import Image from "next/image";
import { useState, useTransition, type ChangeEvent } from "react";
import { AlertCircle, ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import {
  deleteCardMediaAction,
  uploadCardMediaAction,
} from "@/app/admin/(protected)/customers/media-actions";
import {
  getPublicMediaUrl,
  MAX_GALLERY_ITEMS,
  validateImageFile,
} from "@/lib/supabase/storage";
import type { CardMedia } from "@/types/database";

interface CardMediaManagerProps {
  customerId: string;
  cardId: string;
  media: CardMedia[];
}

export function CardMediaManager({
  customerId,
  cardId,
  media,
}: CardMediaManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const logo = media.find((m) => m.media_type === "logo");
  const cover = media.find((m) => m.media_type === "cover");
  const gallery = media.filter((m) => m.media_type === "gallery");

  function handleFileChange(
    mediaType: "logo" | "cover" | "gallery",
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setActiveTarget(mediaType);

    const formData = new FormData();
    formData.append("cardId", cardId);
    formData.append("customerId", customerId);
    formData.append("mediaType", mediaType);
    formData.append("file", file);

    startTransition(async () => {
      const res = await uploadCardMediaAction(formData);
      if (res.error) {
        setError(res.error);
      }
      setActiveTarget(null);
    });
  }

  function handleDelete(mediaId: string) {
    setError(null);
    setActiveTarget(mediaId);
    startTransition(async () => {
      const res = await deleteCardMediaAction(mediaId, customerId);
      if (res.error) {
        setError(res.error);
      }
      setActiveTarget(null);
    });
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Images & Gallery
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            JPG, PNG, or WebP up to 5 MB each. Draft and suspended card media
            are never rendered on public pages.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Logo */}
        <div className="rounded-md border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Business Logo
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              {logo ? (
                <Image
                  src={getPublicMediaUrl(logo.image_path)}
                  alt="Business logo"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                {isPending && activeTarget === "logo" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{logo ? "Replace Logo" : "Upload Logo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isPending}
                  onChange={(e) => handleFileChange("logo", e)}
                  className="sr-only"
                />
              </label>

              {logo && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(logo.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="rounded-md border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Cover Image
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="relative flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              {cover ? (
                <Image
                  src={getPublicMediaUrl(cover.image_path)}
                  alt="Cover image"
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                {isPending && activeTarget === "cover" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{cover ? "Replace Cover" : "Upload Cover"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isPending}
                  onChange={(e) => handleFileChange("cover", e)}
                  className="sr-only"
                />
              </label>

              {cover && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(cover.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="mt-5 rounded-md border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Gallery Photos ({gallery.length}/{MAX_GALLERY_ITEMS})
          </p>
          {gallery.length < MAX_GALLERY_ITEMS && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              {isPending && activeTarget === "gallery" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>Add Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isPending}
                onChange={(e) => handleFileChange("gallery", e)}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {gallery.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            No gallery photos uploaded yet.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-50"
              >
                <Image
                  src={getPublicMediaUrl(item.image_path)}
                  alt="Gallery photo"
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete gallery photo"
                  className="absolute top-1.5 right-1.5 rounded bg-white/90 p-1 text-red-600 shadow-xs hover:bg-white disabled:opacity-50"
                >
                  {isPending && activeTarget === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
