import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">{t("pageNotFound")}</h1>
      <Link href="/" className="text-primary-text hover:underline">
        {t("home")}
      </Link>
    </main>
  );
}
