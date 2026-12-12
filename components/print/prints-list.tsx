import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { PrintCard } from "@/components/print/print-card";
import { useTranslations } from "next-intl";
import { PrintType } from "@/components/print/print-type";

type Prints = {
  /** Prints of the current page only. */
  prints: PrintType[];
  currentPage: number;
  totalPages: number;
};

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPaginationItems(
  currentPage: number,
  totalPages: number,
): PageItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis-end", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      "ellipsis-start",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

function getPageHref(page: number) {
  return page === 1 ? "/prints" : `/prints?page=${page}`;
}

export const PrintsList = ({ prints, currentPage, totalPages }: Prints) => {
  const t = useTranslations();
  const paginationItems = getPaginationItems(currentPage, totalPages);

  if (prints.length === 0) {
    return <p className="text-center text-muted-foreground">{t("noPrints")}</p>;
  }

  return (
    <div className="space-y-8">
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {prints.map((print) => {
          return (
            <li key={print.Id}>
              <PrintCard print={print} />
            </li>
          );
        })}
      </ul>
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                text={t("previous")}
                aria-label={t("previousPage")}
                href={getPageHref(Math.max(1, currentPage - 1))}
                tabIndex={currentPage === 1 ? -1 : undefined}
                aria-disabled={currentPage === 1}
                className={
                  currentPage === 1
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />
            </PaginationItem>

            {paginationItems.map((item) => {
              if (item === "ellipsis-start") {
                return (
                  <PaginationItem key="ellipsis-start">
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              if (item === "ellipsis-end") {
                return (
                  <PaginationItem key="ellipsis-end">
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={item}>
                  <PaginationLink
                    href={getPageHref(item)}
                    isActive={item === currentPage}
                    aria-label={t("goToPage", { page: item })}
                    aria-current={item === currentPage ? "page" : undefined}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                text={t("next")}
                aria-label={t("nextPage")}
                href={getPageHref(Math.min(totalPages, currentPage + 1))}
                tabIndex={currentPage === totalPages ? -1 : undefined}
                aria-disabled={currentPage === totalPages}
                className={
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};
