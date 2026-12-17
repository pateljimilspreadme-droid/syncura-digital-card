"use client";

import { useState } from "react";
import { Ban, CheckCircle, Download, RotateCcw } from "lucide-react";
import QRCode from "qrcode";
import {
  resetQrTagAction,
  toggleDisableQrTagAction,
} from "@/app/admin/(protected)/tags/actions";
import {
  buildCarStickerSvg,
  CAR_STICKER_DEFAULT_TEXT,
  CAR_STICKER_WIDTH,
} from "@/components/admin/carStickerSvg";

interface QrTagRowActionsProps {
  tagId: string;
  tagCode: string;
  status: "unassigned" | "active" | "disabled";
  hasLinkedCard: boolean;
  publicUrl: string;
}

async function getLogoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch("/syncura-logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function QrTagRowActions({
  tagId,
  tagCode,
  status,
  hasLinkedCard,
  publicUrl,
}: QrTagRowActionsProps) {
  const [busy, setBusy] = useState(false);

  async function handleDownloadStickerPng() {
    setBusy(true);
    try {
      const [svgMarkup, logoDataUrl] = await Promise.all([
        QRCode.toString(publicUrl, {
          errorCorrectionLevel: "H",
          margin: 4,
          type: "svg",
          color: { dark: "#000000", light: "#ffffff" },
        }),
        getLogoDataUrl(),
      ]);

      const stickerSvg = buildCarStickerSvg({
        vehicleNumber: tagCode,
        badgeLabel: "Tag ID",
        scanText: CAR_STICKER_DEFAULT_TEXT,
        svgMarkup,
        logoDataUrl,
        width: CAR_STICKER_WIDTH * 2,
      });

      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg)}`;
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new window.Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = svgUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `${tagCode.toLowerCase()}-sticker.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleDisable() {
    setBusy(true);
    try {
      await toggleDisableQrTagAction(
        tagId,
        tagCode,
        status === "disabled",
        hasLinkedCard
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    if (
      !window.confirm(
        `Reset tag ${tagCode} back to Unassigned? The next scan will allow entering new vehicle details.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await resetQrTagAction(tagId, tagCode);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={handleDownloadStickerPng}
        title="Download Print Sticker PNG"
        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Sticker PNG</span>
      </button>

      {status === "active" && (
        <button
          type="button"
          disabled={busy}
          onClick={handleReset}
          title="Unlink and reset tag to Unassigned"
          className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={handleToggleDisable}
        className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-50 ${
          status === "disabled"
            ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        {status === "disabled" ? (
          <>
            <CheckCircle className="h-3.5 w-3.5" />
            <span>Enable</span>
          </>
        ) : (
          <>
            <Ban className="h-3.5 w-3.5" />
            <span>Disable</span>
          </>
        )}
      </button>
    </div>
  );
}
