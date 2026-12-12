import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";

// Header (work in progress): uncomment the 4 "Header" parts to show it.
// import { MainHeader } from "@/components/home/main-header";
import { Background } from "@/components/ui/background";
import { Button } from "@/components/ui/button";
import { PrintsCarousel } from "@/components/print/prints-carousel";
import { ShowcaseCarousel } from "@/components/print/showcase-carousel";

import {
  createSupabaseClient,
  // GetHeadersList, // Header
  GetShowcaseImages,
  GetPrintsList,
} from "@/lib/supabase/client";

// Rebuild in the background at most once an hour to pick up Supabase changes.
export const revalidate = 3600;

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  const { data: mainImage } = createSupabaseClient()
    .storage.from("images")
    .getPublicUrl("faceless_void/IMG_2460.JPG");

  // const headers = await GetHeadersList(); // Header
  // The carousel needs an image for every print.
  const prints = (await GetPrintsList(locale as Locale)).filter(
    (print) => print.MainImage,
  );
  const showcaseImages = await GetShowcaseImages();

  return (
    <main>
      {/* Header */}
      {/* {headers.length > 0 && <MainHeader headers={headers} />} */}
      <section className="home-section-colors min-h-screen bg-background text-foreground flex justify-center px-4 relative">
        {/* background accents */}
        <Background />

        <section className="relative z-10 w-full min-w-0 rounded-lg py-8 sm:py-12">
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-center justify-items-center gap-8 px-6 sm:px-10 md:px-16 md:grid-cols-2 rounded-2xl border border-border/70 bg-card/90 shadow-2xl backdrop-blur-md py-8">
            {/* Text block*/}
            <div className="order-1 max-w-md space-y-4 md:order-1 flex flex-col items-center text-center md:items-start md:text-left">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                {t("heroTitle")}
              </h2>

              <p className="text-muted-foreground">{t("heroText")}</p>

              <Button
                asChild
                variant="default"
                className="inline-flex items-center justify-center rounded-lg px-12 py-6"
              >
                <Link
                  href="/prints"
                  className="inline-flex items-center justify-center rounded-lg px-12 py-6"
                >
                  {t("openGallery")}
                </Link>
              </Button>
            </div>

            {/* Image block */}
            <div className="order-2 md:order-2 flex justify-center">
              <Image
                className="rounded-lg shadow-lg"
                alt="Main Image"
                width={450}
                height={600}
                style={{
                  width: "auto",
                  height: "auto",
                  maxWidth: "100%",
                  maxHeight: "450px",
                }}
                loading="eager"
                src={mainImage.publicUrl}
              />
            </div>
            {prints.length >= 3 && (
              <div className="order-3 w-full min-w-0 md:col-span-2">
                <PrintsCarousel prints={prints} />
              </div>
            )}
          </div>
        </section>
      </section>
      {showcaseImages.length >= 3 && (
        <section className="home-section-colors bg-background py-8">
          <ShowcaseCarousel
            prints={showcaseImages}
            amount={showcaseImages.length}
          />
        </section>
      )}
    </main>
  );
}
