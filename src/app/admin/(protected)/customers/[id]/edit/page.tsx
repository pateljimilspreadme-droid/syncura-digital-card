import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExternalLink, Eye, QrCode } from "lucide-react";
import { CardMediaManager } from "@/components/admin/CardMediaManager";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  CardMedia,
  CardProfileData,
  CustomerWithCard,
  TemplateKey,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Edit Customer | Syncura Digital Card Admin",
};

interface EditCustomerPageProps {
  params: Promise<{ id: string }>;
}

async function EditCustomerContent({ params }: EditCustomerPageProps) {
  await requireAdmin();
  const { id } = await params;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*, digital_cards(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const customer = data as CustomerWithCard;
  const card = customer.digital_cards[0];

  if (!card) {
    notFound();
  }

  const templateKey: TemplateKey =
    card.template_key === "shop" ||
    card.template_key === "pg" ||
    card.template_key === "parking"
      ? card.template_key
      : "professional";

  const { data: mediaData } = await supabase
    .from("card_media")
    .select("*")
    .eq("card_id", card.id)
    .order("sort_order", { ascending: true });

  const media = (mediaData ?? []) as CardMedia[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href={`/admin/customers/${customer.id}/qr`}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <QrCode className="h-3.5 w-3.5" />
          QR Code
        </Link>
        <Link
          href={`/admin/customers/${customer.id}/preview`}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Eye className="h-3.5 w-3.5" />
          Admin Preview
        </Link>
        {card.status === "published" && (
          <Link
            href={`/${card.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Card
          </Link>
        )}
      </div>

      <CustomerForm
        mode="edit"
        customerId={customer.id}
        cardId={card.id}
        initialValues={{
          customer_name: customer.customer_name,
          business_name: customer.business_name,
          phone: customer.phone ?? "",
          email: customer.email ?? "",
          business_category: customer.business_category,
          slug: card.slug,
          template_key: templateKey,
          status: card.status,
          profile_data: (card.profile_data ?? {}) as CardProfileData,
        }}
      />

      <CardMediaManager customerId={customer.id} cardId={card.id} media={media} />
    </div>
  );
}

export default function EditCustomerPage({ params }: EditCustomerPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-64 rounded-lg border border-slate-200 bg-white" />
        </div>
      }
    >
      <EditCustomerContent params={params} />
    </Suspense>
  );
}
