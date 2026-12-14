import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Add Customer | Syncura Digital Card Admin",
};

async function NewCustomerContent() {
  await requireAdmin();
  return <CustomerForm mode="create" />;
}

export default function NewCustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-64 rounded-lg border border-slate-200 bg-white" />
        </div>
      }
    >
      <NewCustomerContent />
    </Suspense>
  );
}
