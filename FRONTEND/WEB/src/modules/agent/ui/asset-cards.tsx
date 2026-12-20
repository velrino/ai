import { useEffect, useRef, useState } from "react";
import styles from "./asset-cards.module.css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import type {
  IApiCoin,
  IApiMarketHistory,
} from "@/shared/api/interfaces/dashboard";
import { useLanguage } from "@/shared/language/language";

function WeekLine({ values }: { values: (number | null)[] }) {
  const week = values.slice(-7).filter((v) => v !== null);
  if (week.length !== 7) return null;
  const min = Math.min(...week);
  const max = Math.max(...week);
  const points = week
    .map(
      (price, i) =>
        `${i * 13},${max === min ? 14 : 26 - ((price - min) * 24) / (max - min)}`,
    )
    .join(" ");
  return (
    <svg
      width="80"
      height="28"
      viewBox="-1 0 80 28"
      aria-hidden="true"
      className="text-cyan-600 dark:text-cyan-400"
    >
      <polyline
        points={points}
        className={styles.line}
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AssetCards({
  rows,
  history,
  label,
}: {
  rows: readonly IApiCoin[];
  history: IApiMarketHistory;
  label: string;
}) {
  const { t, current } = useLanguage();
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ first: true, last: true });
  useEffect(() => {
    const el = list.current!;
    const refresh = () =>
      setEdges({
        first: el.scrollLeft < 2,
        last: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      });
    const observer = new ResizeObserver(refresh);
    observer.observe(el);
    el.addEventListener("scroll", refresh);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", refresh);
    };
  }, []);
  function step(direction: number) {
    const el = list.current!;
    if (el.children.length < 2) return;
    const distance =
      el.children[1].getBoundingClientRect().left -
      el.children[0].getBoundingClientRect().left;
    el.scrollBy({ left: direction * distance });
  }
  const usd = new Intl.NumberFormat(current.locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumSignificantDigits: 7,
  });
  const compact = new Intl.NumberFormat(current.locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const percent = new Intl.NumberFormat(current.locale, {
    style: "percent",
    signDisplay: "exceptZero",
    minimumFractionDigits: 2,
  });
  return (
    <div className="relative -mx-5 mt-2">
      <ul
        ref={list}
        tabIndex={0}
        aria-label={label}
        className="flex gap-3 overflow-x-auto overscroll-x-contain px-5 py-1 tabular-nums -outline-offset-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-safe:scroll-smooth"
      >
        {rows.map((coin, i) => {
          const prices = history.movers.find((item) => item.id === coin.id);
          return (
            <li
              key={coin.id}
              className="w-56 max-w-full shrink-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-3 motion-safe:duration-300 motion-safe:fill-mode-both"
              style={{ animationDelay: i * 60 + "ms" }}
            >
              <Card className="h-full gap-3 px-3 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold">{coin.symbol}</p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={coin.name}
                    >
                      #{coin.rank} · {coin.name}
                    </p>
                  </div>
                  {prices && (
                    <div className="text-right text-[10px] text-muted-foreground">
                      <WeekLine values={prices.values} />
                      7D
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xl font-semibold tracking-tight">
                    {usd.format(coin.price)}
                  </p>
                  <span
                    className={
                      coin.change24h < 0
                        ? "text-rose-700 dark:text-rose-400"
                        : "text-teal-700 dark:text-teal-400"
                    }
                  >
                    {percent.format(coin.change24h / 100)} · 24h
                  </span>
                </div>
                <dl className="grid grid-cols-[1fr_auto] gap-1 border-t pt-2 text-xs [&>dt]:text-muted-foreground [&>dd]:text-right">
                  <dt>{t("marketCap")}</dt>
                  <dd>{compact.format(coin.marketCap)}</dd>
                  <dt>{t("volume24h")}</dt>
                  <dd>{compact.format(coin.volume24h)}</dd>
                </dl>
              </Card>
            </li>
          );
        })}
      </ul>
      {!edges.first && (
        <Button
          size="icon"
          variant="outline"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-background shadow-md dark:bg-background"
          aria-label={t("previous")}
          onClick={() => step(-1)}
        >
          <ChevronLeft />
        </Button>
      )}
      {!edges.last && (
        <Button
          size="icon"
          variant="outline"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-background shadow-md dark:bg-background"
          aria-label={t("next")}
          onClick={() => step(1)}
        >
          <ChevronRight />
        </Button>
      )}
    </div>
  );
}
