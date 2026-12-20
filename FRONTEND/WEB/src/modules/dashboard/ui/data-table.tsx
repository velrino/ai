import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import type { TableData, Column } from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";

const pageSize = 10;

export function DataTable({ data }: { data: TableData }) {
  const { t, current } = useLanguage();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const rowHeader = data.columns.find((col) => col.type === "text");
  const keys = data.searchKeys ?? data.columns.map((c) => c.key);
  const matches = data.rows.filter((row) =>
    keys
      .map((key) => row[key])
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const start = page * pageSize;
  const rows = matches.slice(start, start + pageSize);
  const price = new Intl.NumberFormat(current.locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumSignificantDigits: 7,
    minimumFractionDigits: 2,
    roundingPriority: "morePrecision",
  });
  const compact = new Intl.NumberFormat(current.locale, {
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const change = new Intl.NumberFormat(current.locale, {
    style: "percent",
    signDisplay: "exceptZero",
    minimumFractionDigits: 2,
  });

  const number = new Intl.NumberFormat(current.locale);
  const date = new Intl.DateTimeFormat(current.locale, { timeZone: "UTC" });
  function cell(column: Column, row: Record<string, unknown>) {
    const value = row[column.key];
    if (value == null) return "—";
    const text = String(value);
    if (column.type === "date") return date.format(new Date(text));
    if (column.type === "link" && /^https?:\/\//i.test(text))
      return (
        <a className="underline" href={text}>
          {text}
        </a>
      );
    if (column.type === "badge")
      return (
        <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
          {text}
        </span>
      );
    if (column.format === "currency") return price.format(Number(value));
    if (column.format === "compact") return compact.format(Number(value));
    if (column.format === "change")
      return (
        <span
          className={
            Number(value) < 0
              ? "text-rose-700 dark:text-rose-400"
              : "text-teal-700 dark:text-teal-400"
          }
        >
          {change.format(Number(value) / 100)}
        </span>
      );
    if (column.type === "number") return number.format(Number(value));
    return (
      <>
        {text}
        {column.secondary && (
          <span className="ms-2 text-xs text-muted-foreground">
            {String(row[column.secondary] ?? "")}
          </span>
        )}
      </>
    );
  }
  return (
    <Card className="gap-3">
      <div className="relative mx-4 sm:max-w-xs">
        <Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" />
        <Input
          className="h-9 ps-9"
          type="search"
          aria-label={data.search ?? t("contexts.search")}
          placeholder={data.search ?? t("contexts.search")}
          value={query}
          onChange={(event) => {
            setPage(0);
            setQuery(event.target.value);
          }}
        />
      </div>
      <div className="overflow-x-auto">
        <table
          aria-label={data.title ?? t("dashboard")}
          className="w-full text-right whitespace-nowrap tabular-nums"
        >
          <thead className="bg-muted/60 text-muted-foreground">
            <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-medium">
              {data.columns.map((c) => (
                <th
                  key={c.key}
                  className={c.type === "text" ? "text-left" : undefined}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!rows.length && (
              <tr>
                <td colSpan={data.columns.length} className="p-6 text-center">
                  {data.empty ?? t("contexts.empty")}
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr
                key={String(row.id ?? i)}
                className="border-b hover:bg-muted/40 [&>td]:px-4 [&>td]:py-3"
              >
                {data.columns.map((c) =>
                  c === rowHeader ? (
                    <th
                      key={c.key}
                      scope="row"
                      className="px-4 text-left font-medium"
                    >
                      {cell(c, row)}
                    </th>
                  ) : (
                    <td
                      key={c.key}
                      className={
                        c.format === "index"
                          ? "w-10 text-muted-foreground"
                          : c.type === "text"
                            ? "text-left"
                            : undefined
                      }
                    >
                      {cell(c, row)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-2 px-4">
        <span aria-live="polite" className="me-2 text-xs text-muted-foreground">
          {matches.length ? start + 1 : 0}–{start + rows.length} /{" "}
          {matches.length}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("previous")}
          disabled={!page}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("next")}
          disabled={start + pageSize >= matches.length}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </Card>
  );
}
