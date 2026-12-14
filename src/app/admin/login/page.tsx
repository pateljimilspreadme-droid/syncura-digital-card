import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Admin Login | Syncura Digital Card",
  description: "Sign in to the Syncura Digital Card Admin Dashboard.",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

function getInitialError(errorCode?: string): string | null {
  if (!isSupabaseConfigured() || errorCode === "config") {
    return "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.";
  }
  if (errorCode === "unauthorized") {
    return "Admin authorization is required to access the dashboard.";
  }
  return null;
}

async function LoginCard({ searchParams }: AdminLoginPageProps) {
  const params = await searchParams;
  const initialError = getInitialError(params.error);

  return <LoginForm initialError={initialError} />;
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-900">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Syncura Digital Card
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Admin Dashboard Sign In
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
          <Suspense
            fallback={
              <div className="py-6 text-center text-sm text-slate-500">
                Loading sign-in form...
              </div>
            }
          >
            <LoginCard searchParams={searchParams} />
          </Suspense>
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-800 hover:underline">
            &larr; Back to Syncura Digital Card
          </Link>
        </div>
      </div>
    </main>
  );
}
