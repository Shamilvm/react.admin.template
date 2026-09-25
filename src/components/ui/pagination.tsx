import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Select } from "./select";
import { t } from "@/i18n";

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = Math.min((page - 1) * pageSize + 1, total);
  const to = Math.min(page * pageSize, total);

  return (
    <div
      className={cn(
        "flex flex-col-reverse items-center justify-between gap-2 border-t px-3 py-2.5 sm:flex-row sm:gap-4",
        className,
      )}
    >
      <p className="text-xs text-muted-foreground">
        {total === 0 ? t("common.pagination.noResults") : t("common.pagination.range", { from, to, total })}
      </p>
      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        {onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground min-[400px]:inline">{t("common.pagination.rows")}</span>
            <Select
              aria-label={t("common.pagination.rowsPerPage")}
              options={pageSizeOptions.map((n) => ({ label: String(n), value: String(n) }))}
              value={String(pageSize)}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 w-16 py-0 text-xs"
            />
          </div>
        )}
        <div className="flex items-center gap-0.5 sm:gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 sm:inline-flex"
            onClick={() => onPageChange(1)}
            disabled={page <= 1}
            aria-label={t("common.pagination.firstPage")}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label={t("common.pagination.previousPage")}
          >
            <ChevronLeft />
          </Button>
          <span className="whitespace-nowrap px-2 text-xs font-medium">
            {page} / {totalPages}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label={t("common.pagination.nextPage")}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 sm:inline-flex"
            onClick={() => onPageChange(totalPages)}
            disabled={page >= totalPages}
            aria-label={t("common.pagination.lastPage")}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

export { Pagination };
