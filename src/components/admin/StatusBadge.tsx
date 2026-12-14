import type { CardStatus } from "@/types/database";

const STATUS_STYLES: Record<CardStatus, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  draft: "border-amber-200 bg-amber-50 text-amber-800",
  suspended: "border-red-200 bg-red-50 text-red-800",
};

const STATUS_LABELS: Record<CardStatus, string> = {
  published: "Published",
  draft: "Draft",
  suspended: "Suspended",
};

export function StatusBadge({ status }: { status: CardStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
