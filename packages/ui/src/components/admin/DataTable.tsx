import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  useState,
  type ComponentProps,
  type CSSProperties,
  type Key,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn.js";
import { Checkbox } from "../Checkbox.js";
import { Skeleton } from "./Skeleton.js";

export type DataTableColumn<T> = {
  key: string;
  title: ReactNode;
  /** 未指定时使用 key 作为字段名。 */
  field?: keyof T;
  cell?: (row: T, index: number) => ReactNode;
  sortable?: boolean | ((a: T, b: T) => number);
  align?: "left" | "center" | "right";
  width?: CSSProperties["width"];
};
export type DataTableSort = { key: string; direction: "asc" | "desc" };
export type DataTableProps<T> = Omit<ComponentProps<"table">, "children"> & {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  /** 分页或刷新数据时请使用稳定的行标识，默认取 id 或原始下标。 */
  rowKey?: keyof T | ((row: T) => Key);
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  /** 服务端排序或宿主已在分页前排序时，仅更新表头。 */
  manualSorting?: boolean;
  selectable?: boolean;
  selectedKeys?: readonly Key[];
  defaultSelectedKeys?: readonly Key[];
  onSelectedKeysChange?: (keys: Key[]) => void;
  empty?: ReactNode;
  loading?: boolean;
  skeletonRows?: number;
};
function read<T>(row: T, column: DataTableColumn<T>) {
  return row[column.field ?? (column.key as keyof T)];
}
const collator = new Intl.Collator(undefined, { numeric: true });
export function DataTable<T extends object>({
  columns,
  data,
  rowKey,
  sort,
  defaultSort,
  onSortChange,
  manualSorting,
  selectable,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectedKeysChange,
  empty = "暂无数据",
  loading = false,
  skeletonRows = 5,
  className,
  ...props
}: DataTableProps<T>) {
  const [internalSort, setSort] = useState(defaultSort);
  const [keys, setKeys] = useState(defaultSelectedKeys);
  const current = sort === undefined ? internalSort : sort;
  const selected = new Set(selectedKeys ?? keys);
  const rows = data.map((row, index) => {
    const key =
      typeof rowKey === "function"
        ? rowKey(row)
        : (row[rowKey ?? ("id" as keyof T)] as Key);
    return { row, key: key ?? index };
  });
  const column = columns.find((item) => item.key === current?.key);
  if (!manualSorting && current && column?.sortable) {
    const compare =
      typeof column.sortable === "function"
        ? column.sortable
        : (a: T, b: T) => {
            const left = read(a, column);
            const right = read(b, column);
            return typeof left === "number" && typeof right === "number"
              ? left - right
              : collator.compare(String(left ?? ""), String(right ?? ""));
          };
    rows.sort(
      (a, b) => compare(a.row, b.row) * (current.direction === "asc" ? 1 : -1),
    );
  }
  const count = rows.filter(({ key }) => selected.has(key)).length;
  const all = count > 0 && count === rows.length;
  function changeSelection(items: Key[], checked: boolean) {
    // 全选只修改当前可见页，保留筛选或翻页前已选的其他行。
    const next = new Set(selected);
    for (const item of items) {
      if (checked) next.add(item);
      else next.delete(item);
    }
    const values = Array.from(next);
    if (selectedKeys === undefined) setKeys(values);
    onSelectedKeysChange?.(values);
  }
  const span = columns.length + Number(!!selectable);
  const padding =
    "sw-box swell:border-b swell:border-sw-line swell:px-4 swell:py-3";
  return (
    <div className="sw-table-scroll swell:min-w-0 swell:max-w-full swell:overflow-x-auto">
      <table
        {...props}
        aria-busy={loading}
        className={cn(
          "swell:w-full swell:border-collapse swell:text-left swell:text-sm swell:whitespace-nowrap swell:text-sw-ink",
          className,
        )}
      >
        <thead className="swell:bg-sw-soft/60 swell:text-xs swell:text-sw-muted">
          <tr>
            {selectable && (
              <th scope="col" className={cn(padding, "swell:w-10")}>
                <Checkbox
                  aria-label="全选当前页"
                  disabled={loading || !rows.length}
                  checked={all || (count ? "indeterminate" : false)}
                  onCheckedChange={(checked) =>
                    changeSelection(
                      rows.map(({ key }) => key),
                      checked === true,
                    )
                  }
                />
              </th>
            )}
            {columns.map((item) => {
              const direction =
                current?.key === item.key ? current.direction : undefined;
              const Icon =
                direction === "asc"
                  ? ArrowUp
                  : direction === "desc"
                    ? ArrowDown
                    : ArrowUpDown;
              return (
                <th
                  scope="col"
                  key={item.key}
                  className={cn(padding, "swell:font-medium")}
                  style={{ width: item.width, textAlign: item.align ?? "left" }}
                  aria-sort={
                    !item.sortable
                      ? undefined
                      : direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                          ? "descending"
                          : "none"
                  }
                >
                  {item.sortable ? (
                    <button
                      type="button"
                      className="sw-control swell:inline-flex swell:items-center swell:gap-1 swell:hover:text-sw-ink"
                      onClick={() => {
                        const next: DataTableSort = {
                          key: item.key,
                          direction: direction === "asc" ? "desc" : "asc",
                        };
                        if (sort === undefined) setSort(next);
                        onSortChange?.(next);
                      }}
                    >
                      {item.title}
                      <Icon size={14} aria-hidden />
                    </button>
                  ) : (
                    item.title
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: skeletonRows }, (_, i) => (
              <tr key={i} aria-hidden="true">
                {Array.from({ length: span }, (_, j) => (
                  <td key={j} className={padding}>
                    <Skeleton variant="text" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length ? (
            rows.map(({ row, key }, index) => (
              <tr
                key={key}
                data-selected={selectable && selected.has(key)}
                className="swell:hover:bg-sw-soft/40 swell:data-[selected=true]:bg-sw-accent/10"
              >
                {selectable && (
                  <td className={padding}>
                    <Checkbox
                      aria-label={`选择第 ${index + 1} 行`}
                      checked={selected.has(key)}
                      onCheckedChange={(checked) =>
                        changeSelection([key], checked === true)
                      }
                    />
                  </td>
                )}
                {columns.map((item) => (
                  <td
                    key={item.key}
                    className={padding}
                    style={{ textAlign: item.align }}
                  >
                    {item.cell
                      ? item.cell(row, index)
                      : String(read(row, item) ?? "")}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={span}
                className="swell:p-8 swell:text-center swell:text-sw-muted"
              >
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
