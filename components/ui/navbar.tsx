"use client";

import { Link } from "@/i18n/navigation";

import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

import { useEffect, useState } from "react";
import { ThemeChanger } from "@/components/theme/theme-changer";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language/language-switcher";
import { useTranslations } from "next-intl";

export const Navbar = () => {
  const t = useTranslations();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <nav className="top-0 z-50 border-b border-border bg-card text-card-foreground shadow-sm">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="hover:text-primary-text">
          {t("brand")}
        </Link>
        <div className="hidden md:flex space-x-6">
          <Link href="/" className="block hover:text-primary-text">
            {t("home")}
          </Link>
          <Link href="/prints" className="hover:text-primary-text">
            {t("gallery")}
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <ThemeChanger />
          <Button
            variant="ghost"
            className="md:hidden"
            aria-label={t("toggleMenu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="md:hidden shadow-md">
          <ul className="flex flex-col p-4 space-y-2 items-center text-center">
            <li>
              <Link href="/" className="block hover:text-primary-text">
                {t("home")}
              </Link>
            </li>
            <li>
              <Link href="/prints" className="hover:text-primary-text">
                {t("gallery")}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </nav>
  );
};
