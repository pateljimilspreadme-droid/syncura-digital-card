"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { updateCardStatusAction } from "@/app/admin/(protected)/customers/actions";
import type { CardStatus } from "@/types/database";

interface CardStatusButtonProps {
  cardId: string;
  currentStatus: CardStatus;
}

export function CardStatusButton({
  cardId,
  currentStatus,
}: CardStatusButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const nextStatus: CardStatus =
    currentStatus === "published" ? "suspended" : "published";
  const label = currentStatus === "published" ? "Suspend" : "Publish";

  function handleToggle() {
    setError(null);
    startTransition(async () => {
      const res = await updateCardStatusAction(cardId, nextStatus);
      if (res.error) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
          currentStatus === "published"
            ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
        }`}
      >
        {isPending && <Loader2 className="h-3 w-3 animate-spin" />}
        {label}
      </button>
      {error && <span className="mt-1 text-[11px] text-red-600">{error}</span>}
    </div>
  );
}
