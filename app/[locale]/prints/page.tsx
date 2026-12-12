import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PrintsList } from "@/components/print/prints-list";
import { PrintType } from "@/components/print/print-type";
import { Background } from "@/components/ui/background";

import { GetPrintsList } from "@/lib/supabase/client";

// Rebuild in the background at most once an hour to pick up Supabase changes.
export const revalidate = 3600;

export default async function PrintsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  const prints: PrintType[] = await GetPrintsList(locale as Locale);

  return (
    <main>
      <section className="min-h-screen bg-background text-foreground flex justify-center px-6 py-8 relative overflow-visible">
        <Background />
        <div className="pb-8">
          <h1 className="mb-8 text-center text-3xl font-bold leading-none tracking-tight">
            {t("allPrints")}
          </h1>
          {prints?.length ? (
            <PrintsList prints={prints} />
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
