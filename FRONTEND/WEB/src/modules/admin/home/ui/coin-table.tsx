import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { IApiCoin } from "@/shared/api/interfaces/dashboard";
import { useLanguage } from "@/shared/language/language";

const pageSize = 10;

export function CoinTable({ coins }: { coins: IApiCoin[] }) {
  const { t, current } = useLanguage();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const matches = coins.filter((coin) =>
    `${coin.name} ${coin.symbol}`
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

  return (
    <Card className="gap-3">
      <div className="relative mx-4 sm:max-w-xs">
        <Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" />
        <Input
          className="h-9 ps-9"
          type="search"
          aria-label={t("searchCoin")}
          placeholder={t("searchCoin")}
          value={query}
          onChange={(event) => {
            setPage(0);
            setQuery(event.target.value);
          }}
        />
      </div>
      <div className="overflow-x-auto">
        <table
          aria-label={t("topCoins")}
          className="w-full text-right whitespace-nowrap tabular-nums"
        >
          <thead className="bg-muted/60 text-muted-foreground">
            <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-medium">
              <th>#</th>
              <th className="text-left">{t("asset")}</th>
              <th>{t("coinPrice")}</th>
              <th>24h</th>
              <th>{t("marketCap")}</th>
              <th>{t("volume24h")}</th>
            </tr>
          </thead>
          <tbody>
            {!rows.length && (
              <tr>
                <td colSpan={6} className="p-6 text-center">
                  {t("noCoins")}
                </td>
              </tr>
            )}
            {rows.map((coin) => (
              <tr
                key={coin.id}
                className="border-b hover:bg-muted/40 [&>td]:px-4 [&>td]:py-3"
              >
                <td className="w-10 text-muted-foreground">{coin.rank}</td>
                <th scope="row" className="px-4 text-left font-medium">
                  {coin.name}{" "}
                  <span className="ms-1 text-xs text-muted-foreground">
                    {coin.symbol}
                  </span>
                </th>
                <td>{price.format(coin.price)}</td>
                <td
                  className={
                    coin.change24h < 0
                      ? "text-rose-700 dark:text-rose-400"
                      : "text-teal-700 dark:text-teal-400"
                  }
                >
                  {change.format(coin.change24h / 100)}
                </td>
                <td>{compact.format(coin.marketCap)}</td>
                <td>{compact.format(coin.volume24h)}</td>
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
