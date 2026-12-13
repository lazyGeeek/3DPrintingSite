import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { PrintDetail } from "@/components/print/print-detail";

import { GetPrint } from "@/lib/supabase/client";

// Rendered on every request, so Supabase changes show up right away.
export const dynamic = "force-dynamic";

export default async function PrintPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);

  const print = await GetPrint(id, locale as Locale);

  if (!print) {
    notFound();
  }

  return (
    <main>
      <PrintDetail print={print} />
    </main>
  );
}
