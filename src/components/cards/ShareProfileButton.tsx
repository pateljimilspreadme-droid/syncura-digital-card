"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareProfileButtonProps {
  businessName: string;
  slug: string;
  className?: string;
}

export function ShareProfileButton({
  businessName,
  slug,
  className = "",
}: ShareProfileButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/${slug}`
        : `/${slug}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: businessName,
          text: `${businessName} – Digital Visiting Card`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard copy below.
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts.
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" />
          <span>Share Profile</span>
        </>
      )}
    </button>
  );
}
