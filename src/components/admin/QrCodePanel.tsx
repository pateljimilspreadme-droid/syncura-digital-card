"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Printer,
  Share2,
} from "lucide-react";
import type { CardStatus } from "@/types/database";

interface QrCodePanelProps {
  businessName: string;
  slug: string;
  status: CardStatus;
  publicUrl: string;
  pngDataUrl: string;
  svgMarkup: string;
}

export function QrCodePanel({
  businessName,
  slug,
  status,
  publicUrl,
  pngDataUrl,
  svgMarkup,
}: QrCodePanelProps) {
  const [copied, setCopied] = useState(false);

  function handleDownloadPng() {
    const link = document.createElement("a");
    link.href = pngDataUrl;
    link.download = `${slug}-qr.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function handleDownloadSvg() {
    const blob = new Blob([svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${slug}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  async function handleCopyUrl() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${businessName} – Digital Visiting Card`,
          text: `View ${businessName}'s digital visiting card`,
          url: publicUrl,
        });
        return;
      } catch {
        // Fall back to copying URL if user cancels or native share is unavailable.
      }
    }
    await handleCopyUrl();
  }

  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Banner (hidden when printing) */}
      {status === "draft" && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 print:hidden"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">Draft Card — Not Publicly Accessible</p>
            <p className="mt-0.5 text-xs text-amber-800">
              You can preview this QR code now, but visitors scanning it will
              see Not Found until you publish the card.
            </p>
          </div>
        </div>
      )}

      {status === "suspended" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 print:hidden"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div>
            <p className="font-medium">
              Suspended Card — Publicly Unavailable
            </p>
            <p className="mt-0.5 text-xs text-red-800">
              This profile is currently suspended. Do not distribute or share
              this QR code until the card is published again.
            </p>
          </div>
        </div>
      )}

      {/* Printable QR Card */}
      <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8 text-center print:border-slate-300 print:shadow-none">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Syncura Digital Card
        </p>
        <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
          {businessName}
        </h2>

        <div className="my-6 flex justify-center">
          <div className="inline-block rounded-lg border border-slate-200 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pngDataUrl}
              alt={`QR code for ${businessName}`}
              width={256}
              height={256}
              className="h-56 w-56 sm:h-64 sm:w-64"
            />
          </div>
        </div>

        <p className="text-sm font-medium text-slate-800">
          Scan to View Digital Card
        </p>
        <p className="mt-1.5 break-all font-mono text-xs text-slate-500">
          {publicUrl}
        </p>
      </div>

      {/* Actions (hidden when printing) */}
      <div className="mx-auto max-w-md space-y-3 print:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            <span>Download SVG</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Copied URL</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy URL</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>Print QR</span>
          </button>
        </div>

        {status === "published" && (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Link</span>
            </button>

            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Open Card</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
