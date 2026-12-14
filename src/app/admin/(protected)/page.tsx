import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CardStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Dashboard | Syncura Digital Card Admin",
};

interface RecentCustomerRow {
  id: string;
  customer_name: string;
  business_name: string;
  business_category: string;
  phone: string;
  created_at: string;
  digital_cards: {
    id: string;
    slug: string;
    status: CardStatus;
  }[];
}

interface DashboardData {
  totalCustomers: number;
  publishedCards: number;
  draftCards: number;
  suspendedCards: number;
  recentCustomers: RecentCustomerRow[];
  loadError: string | null;
}

async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();

  const [customersRes, publishedRes, draftRes, suspendedRes, recentRes] =
    await Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase
        .from("digital_cards")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("digital_cards")
        .select("id", { count: "exact", head: true })
        .eq("status", "draft"),
      supabase
        .from("digital_cards")
        .select("id", { count: "exact", head: true })
        .eq("status", "suspended"),
      supabase
        .from("customers")
        .select(
          "id, customer_name, business_name, business_category, phone, created_at, digital_cards(id, slug, status)"
        )
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const firstError =
    customersRes.error ||
    publishedRes.error ||
    draftRes.error ||
    suspendedRes.error ||
    recentRes.error;

  if (firstError) {
    return {
      totalCustomers: 0,
      publishedCards: 0,
      draftCards: 0,
      suspendedCards: 0,
      recentCustomers: [],
      loadError:
        "Unable to load dashboard data. Verify database migrations are applied.",
    };
  }

  return {
    totalCustomers: customersRes.count ?? 0,
    publishedCards: publishedRes.count ?? 0,
    draftCards: draftRes.count ?? 0,
    suspendedCards: suspendedRes.count ?? 0,
    recentCustomers: (recentRes.data ?? []) as RecentCustomerRow[],
    loadError: null,
  };
}

async function DashboardContent() {
  await requireAdmin();
  const data = await getDashboardData();

  const stats = [
    { label: "Total Customers", value: data.totalCustomers },
    { label: "Published Cards", value: data.publishedCards },
    { label: "Draft Profiles", value: data.draftCards },
    { label: "Suspended Profiles", value: data.suspendedCards },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of Syncura Digital Card profiles and customer status.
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

      {data.loadError && (
        <div
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {data.loadError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Recently Added Customers
          </h2>
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data.recentCustomers.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No customer records yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first shop or PG customer to create their digital card
              profile.
            </p>
            <div className="mt-4">
              <Link
                href="/admin/customers/new"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Customer
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {data.recentCustomers.map((customer) => {
              const card = customer.digital_cards[0];
              return (
                <div
                  key={customer.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {customer.business_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {customer.customer_name} · {customer.business_category}
                      {customer.phone ? ` · ${customer.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {card && (
                      <>
                        <span className="hidden font-mono text-xs text-slate-500 sm:inline">
                          /{card.slug}
                        </span>
                        <StatusBadge status={card.status} />
                      </>
                    )}
                    <Link
                      href={`/admin/customers/${customer.id}/edit`}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-7 w-40 rounded bg-slate-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="h-24 rounded-lg border border-slate-200 bg-white" />
            <div className="h-24 rounded-lg border border-slate-200 bg-white" />
            <div className="h-24 rounded-lg border border-slate-200 bg-white" />
            <div className="h-24 rounded-lg border border-slate-200 bg-white" />
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
