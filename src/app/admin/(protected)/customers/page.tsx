import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Plus, Search } from "lucide-react";
import { CardStatusButton } from "@/components/admin/CardStatusButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BUSINESS_CATEGORIES } from "@/lib/validation/customer";
import type { CardStatus, CustomerWithCard } from "@/types/database";

export const metadata: Metadata = {
  title: "Customers | Syncura Digital Card Admin",
};

interface CustomersPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    saved?: string;
  }>;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function CustomersContent({ searchParams }: CustomersPageProps) {
  await requireAdmin();
  const params = await searchParams;
  const queryText = (params.q ?? "").trim().toLowerCase();
  const categoryFilter = (params.category ?? "").trim().toLowerCase();
  const statusFilter = (params.status ?? "").trim().toLowerCase();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*, digital_cards(*)")
    .order("created_at", { ascending: false });

  const customers = ((data ?? []) as CustomerWithCard[]).filter((item) => {
    const card = item.digital_cards[0];
    if (
      categoryFilter &&
      item.business_category.toLowerCase() !== categoryFilter
    ) {
      return false;
    }
    if (statusFilter && (!card || card.status !== statusFilter)) {
      return false;
    }
    if (queryText) {
      const haystack = [
        item.customer_name,
        item.business_name,
        item.phone,
        card?.slug ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(queryText)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Customers
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage customer records and digital visiting card profiles.
          </p>
        </div>
        <Link
          href="/admin/customers/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </Link>
      </div>

      {params.saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            {params.saved === "created"
              ? "Customer and digital card profile created."
              : "Customer and digital card profile updated."}
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Failed to load customer records.
        </div>
      )}

      {/* Search & Filters */}
      <form
        method="GET"
        action="/admin/customers"
        className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-4"
      >
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search by customer, business, phone, or slug..."
            className="block w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <select
          name="category"
          defaultValue={params.category ?? ""}
          className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
        >
          <option value="">All Categories</option>
          {BUSINESS_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            name="status"
            defaultValue={params.status ?? ""}
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="suspended">Suspended</option>
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Apply
          </button>
        </div>
      </form>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {customers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              {queryText || categoryFilter || statusFilter
                ? "No customers match your filters"
                : "No customers added yet"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {queryText || categoryFilter || statusFilter
                ? "Try clearing your search or filter selections."
                : "Create your first customer profile to set up their digital visiting card."}
            </p>
            {!(queryText || categoryFilter || statusFilter) && (
              <div className="mt-4">
                <Link
                  href="/admin/customers/new"
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Customer
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Profile URL</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {customers.map((customer) => {
                  const card = customer.digital_cards[0];
                  const status: CardStatus = card?.status ?? "draft";
                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {customer.customer_name}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {customer.business_name}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">
                        {customer.business_category}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {customer.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {card ? `/${card.slug}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(customer.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/customers/${customer.id}/qr`}
                            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            QR Code
                          </Link>
                          <Link
                            href={`/admin/customers/${customer.id}/preview`}
                            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Preview
                          </Link>
                          <Link
                            href={`/admin/customers/${customer.id}/edit`}
                            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </Link>
                          {card && (
                            <CardStatusButton
                              cardId={card.id}
                              currentStatus={status}
                            />
                          )}
                        </div>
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

export default function CustomersPage({ searchParams }: CustomersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-44 rounded bg-slate-200" />
          <div className="h-16 rounded-lg border border-slate-200 bg-white" />
          <div className="h-64 rounded-lg border border-slate-200 bg-white" />
        </div>
      }
    >
      <CustomersContent searchParams={searchParams} />
    </Suspense>
  );
}
