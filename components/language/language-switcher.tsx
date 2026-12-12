"use client";

import { useLocale, useTranslations, type Locale } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "uk", label: "Ukr" },
  { code: "en", label: "Eng" },
];

export function LanguageSwitcher() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="flex rounded-lg border border-border bg-muted p-0.5 text-sm"
    >
      {LANGUAGES.map(({ code, label }) => (
        <Link
          key={code}
          href={pathname}
          locale={code}
          lang={code}
          aria-current={code === locale ? "true" : undefined}
          className={cn(
            "rounded-md px-2 py-1 transition-colors",
            "focus-visible:outline-2 focus-visible:outline-primary",
            code === locale
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
