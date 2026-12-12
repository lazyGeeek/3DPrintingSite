import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PrintsList } from "@/components/print/prints-list";
import { PrintType } from "@/components/print/print-type";
import { Background } from "@/components/ui/background";

import { PRINTS_PER_PAGE, parsePage } from "@/lib/pagination";
import { GetPrintsList } from "@/lib/supabase/client";

// Rendered on every request, so Supabase changes show up right away.
export const dynamic = "force-dynamic";

export default async function PrintsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  const prints: PrintType[] = await GetPrintsList(locale as Locale);

  const totalPages = Math.ceil(prints.length / PRINTS_PER_PAGE);
  const currentPage = parsePage((await searchParams).page, totalPages);
  const firstPrint = (currentPage - 1) * PRINTS_PER_PAGE;

  return (
    <main>
      <section className="min-h-screen bg-background text-foreground flex justify-center px-6 py-8 relative overflow-visible">
        <Background />
        <div className="pb-8">
          <h1 className="mb-8 text-center text-3xl font-bold leading-none tracking-tight">
            {t("allPrints")}
          </h1>
          {prints?.length ? (
            <PrintsList
              prints={prints.slice(firstPrint, firstPrint + PRINTS_PER_PAGE)}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          ) : (
            <p className="mb-8 text-center text-3xl tracking-tight">
              {t("printsLoadFailed")}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
