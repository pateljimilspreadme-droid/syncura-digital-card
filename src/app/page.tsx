import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 text-slate-900">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Syncura Solutions
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Syncura Digital Card
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Digital visiting card platform for local businesses, shop owners, and
          PG properties. Project foundation is active (Phase 1).
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Admin Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
