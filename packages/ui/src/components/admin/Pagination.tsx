import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../../utils/cn.js";

export type PaginationProps = ComponentProps<"nav"> & {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};
function pages(current: number, last: number) {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, null, last];
  if (current >= last - 3)
    return [1, null, last - 4, last - 3, last - 2, last - 1, last];
  return [1, null, current - 1, current, current + 1, null, last];
}
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  className,
  ...props
}: PaginationProps) {
  const last = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const current = Math.max(1, Math.min(page, last));
  const control =
    "sw-control swell:inline-flex swell:size-8 swell:items-center swell:justify-center swell:rounded-lg swell:hover:bg-sw-soft swell:disabled:opacity-40 swell:aria-[current=page]:bg-sw-primary swell:aria-[current=page]:text-sw-inverse";
  return (
    <nav
      aria-label="分页"
      {...props}
      className={cn(
        "swell:flex swell:flex-wrap swell:items-center swell:gap-0.5 swell:text-sm swell:tabular-nums",
        className,
      )}
    >
      <button
        type="button"
        aria-label="上一页"
        className={control}
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      {pages(current, last).map((value, i) =>
        value === null ? (
          <span key={"gap" + i} aria-hidden="true" className="swell:px-1">
            …
          </span>
        ) : (
          <button
            type="button"
            className={control}
            key={value}
            aria-label={`第 ${value} 页`}
            aria-current={current === value ? "page" : undefined}
            onClick={() => {
              if (current !== value) onPageChange(value);
            }}
          >
            {value}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="下一页"
        className={control}
        disabled={current === last}
        onClick={() => onPageChange(current + 1)}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </nav>
  );
}
