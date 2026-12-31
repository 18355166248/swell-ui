import type { ComponentProps } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn.js";

export function Breadcrumb(props: ComponentProps<"nav">) {
  return <nav aria-label="面包屑" {...props} />;
}
export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      {...props}
      className={cn(
        "sw-box swell:flex swell:flex-wrap swell:items-center swell:gap-2 swell:list-none swell:p-0 swell:text-sm swell:text-sw-muted",
        className,
      )}
    />
  );
}
export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      {...props}
      className={cn("swell:inline-flex swell:items-center", className)}
    />
  );
}
export function BreadcrumbLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "swell:text-inherit swell:no-underline swell:hover:text-sw-ink",
        className,
      )}
    />
  );
}
export function BreadcrumbSeparator({
  children,
  ...props
}: ComponentProps<"li">) {
  return (
    <li role="presentation" aria-hidden="true" {...props}>
      {children ?? <ChevronRight size={14} />}
    </li>
  );
}
export function BreadcrumbPage({
  className,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      aria-current="page"
      {...props}
      className={cn("swell:font-medium swell:text-sw-ink", className)}
    />
  );
}
