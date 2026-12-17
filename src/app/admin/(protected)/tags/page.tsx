import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, QrCode, Search } from "lucide-react";
import { BulkTagGeneratorForm } from "@/components/admin/BulkTagGeneratorForm";
import { QrTagRowActions } from "@/components/admin/QrTagActions";
import { QrTagBatchPrintButton } from "@/components/admin/QrTagBatchPrintButton";
import { requireAdmin } from "@/lib/auth";
import { buildTagPublicUrl } from "@/lib/qr";
import { createClient } from "@/lib/supabase/server";
import type { CardProfileData, QrTag } from "@/types/database";

export const metadata: Metadata = {
  title: "QR Tags Inventory | Syncura Digital Card Admin",
};

interface TagsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    batch?: string;
  }>;
}

interface TagWithCardRow extends QrTag {
  digital_cards: {
    id: string;
    customer_id: string;
    slug: string;
    status: string;
    profile_data: CardProfileData;
  } | null;
}

function getSuggestedNextNumber(tags: QrTag[]): number {
  let maxNum = 0;
  for (const tag of tags) {
    const match = tag.tag_code.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  return maxNum + 1;
}

function TagStatusBadge({ status }: { status: QrTag["status"] }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
        Active
      </span>
    );
  }
  if (status === "disabled") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 ring-1 ring-red-200">
        Disabled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
      Unassigned
    </span>
  );
}

async function QrTagsContent({ searchParams }: TagsPageProps) {
  await requireAdmin();
  const params = await searchParams;
  const queryText = (params.q ?? "").trim().toLowerCase();
  const statusFilter = (params.status ?? "").trim().toLowerCase();
  const batchFilter = (params.batch ?? "").trim();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("qr_tags")
    .select(
      "id, tag_code, batch_name, partner_name, status, digital_card_id, activated_at, created_at, updated_at, digital_cards(id, customer_id, slug, status, profile_data)"
    )
    .order("tag_code", { ascending: true });

  const allTags = (data ?? []) as unknown as TagWithCardRow[];
  const batches = Array.from(new Set(allTags.map((t) => t.batch_name)));
  const suggestedStartNumber = getSuggestedNextNumber(allTags);

  const counts = {
    total: allTags.length,
    unassigned: allTags.filter((t) => t.status === "unassigned").length,
    active: allTags.filter((t) => t.status === "active").length,
    disabled: allTags.filter((t) => t.status === "disabled").length,
  };

  const filteredTags = allTags.filter((tag) => {
    if (statusFilter && tag.status !== statusFilter) return false;
    if (batchFilter && tag.batch_name !== batchFilter) return false;
    if (queryText) {
      const profile = tag.digital_cards?.profile_data;
      const haystack = [
        tag.tag_code,
        tag.batch_name,
        tag.partner_name ?? "",
        profile?.vehicle_number ?? "",
        profile?.owner_name ?? "",
        profile?.business_name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(queryText)) return false;
    }
    return true;
  });

  const printableTags = filteredTags
    .map((tag) => {
      const { url } = buildTagPublicUrl(tag.tag_code);
      return url ? { tagCode: tag.tag_code, publicUrl: url } : null;
    })
    .filter((item): item is { tagCode: string; publicUrl: string } =>
      Boolean(item)
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Pre-Printed QR Tags
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage bulk sticker batches. First scan activates the tag once;
            subsequent scans display the locked vehicle card.
          </p>
        </div>

        <QrTagBatchPrintButton tags={printableTags} />
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Could not load <code className="font-mono">qr_tags</code>. Please
          apply migration{" "}
          <code className="font-mono">0006_qr_tags_inventory.sql</code> in
          Supabase first.
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Tags</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-amber-700">
            Unassigned (Ready)
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {counts.unassigned}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-emerald-700">
            Active (Linked)
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {counts.active}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Disabled</p>
          <p className="mt-1 text-2xl font-bold text-slate-600">
            {counts.disabled}
          </p>
        </div>
      </div>

      {/* Bulk Generator */}
      <BulkTagGeneratorForm suggestedStartNumber={suggestedStartNumber} />

      {/* Search & Filters */}
      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search tag ID, vehicle number, partner..."
            className="block w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <select
          name="status"
          defaultValue={params.status ?? ""}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="unassigned">Unassigned</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>

        <select
          name="batch"
          defaultValue={params.batch ?? ""}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        >
          <option value="">All Batches</option>
          {batches.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </form>

      {/* Tags Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredTags.length === 0 ? (
          <div className="p-10 text-center">
            <QrCode className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No QR tags found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Use the generator above to create your first batch of pre-printed
              tags.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Tag ID</th>
                  <th className="px-4 py-3">Batch / Partner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Linked Vehicle</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTags.map((tag) => {
                  const { url } = buildTagPublicUrl(tag.tag_code);
                  const publicUrl = url ?? `/t/${tag.tag_code}`;
                  const linkedCard = tag.digital_cards;
                  const profile = linkedCard?.profile_data;

                  return (
                    <tr key={tag.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900">
                            {tag.tag_code}
                          </span>
                          <a
                            href={`/t/${tag.tag_code}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open tag scan URL"
                            className="text-slate-400 hover:text-[#0B7A72]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">
                          {tag.batch_name}
                        </p>
                        {tag.partner_name && (
                          <p className="text-xs text-slate-500">
                            {tag.partner_name}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <TagStatusBadge status={tag.status} />
                      </td>
                      <td className="px-4 py-3">
                        {linkedCard ? (
                          <div>
                            <p className="font-mono text-xs font-semibold text-slate-900">
                              {profile?.vehicle_number || "Vehicle Linked"}
                            </p>
                            <p className="text-xs text-slate-600">
                              {profile?.owner_name || profile?.business_name} ·{" "}
                              <Link
                                href={`/admin/customers/${linkedCard.customer_id}/edit`}
                                className="font-medium text-[#0B7A72] hover:underline"
                              >
                                Edit Details
                              </Link>
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Awaiting first scan
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <QrTagRowActions
                          tagId={tag.id}
                          tagCode={tag.tag_code}
                          status={tag.status}
                          hasLinkedCard={Boolean(tag.digital_card_id)}
                          publicUrl={publicUrl}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminQrTagsPage(props: TagsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
      }
    >
      <QrTagsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
