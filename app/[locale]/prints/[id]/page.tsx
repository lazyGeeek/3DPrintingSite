import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { PrintDetail } from "@/components/print/print-detail";
import { PrintType } from "@/components/print/print-type";

import { routing } from "@/i18n/routing";
import { GetPrintsList } from "@/lib/supabase/client";

// Rebuild in the background at most once an hour to pick up Supabase changes.
export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ id: string }[]> {
  const prints = await GetPrintsList(routing.defaultLocale);

  return prints.map((print) => ({
    id: String(print.Id),
  }));
}

export default async function PrintsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);

  const prints = await GetPrintsList(locale as Locale);
  const print = prints.find((item: PrintType) => item.Id === id);

  if (!print) {
    notFound();
  }

  return (
    <main>
      <PrintDetail print={print} />
    </main>
  );
}
