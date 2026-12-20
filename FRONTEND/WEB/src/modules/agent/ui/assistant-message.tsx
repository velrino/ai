import type { DashboardData } from "@/shared/dashboard/use-domain-data";
import { memo, useMemo } from "react";
import type { IApiDashboard } from "@/shared/api/interfaces/dashboard";
import { useLanguage } from "@/shared/language/language";
import { marketQuery, type Shortcut } from "../domain/market-query";
import { AssistantOrb } from "./assistant-orb";
import { AssetCards } from "./asset-cards";
import { TypedReply } from "./typed-reply";

export type Turn = {
  question: string;
  action?: Shortcut | "summary" | "metrics";
};

export const AssistantMessage = memo(function AssistantMessage({
  turn,
  data,
  typing,
  onComplete,
}: {
  turn: Turn;
  data: IApiDashboard | DashboardData;
  typing: boolean;
  onComplete: () => void;
}) {
  const { t, current } = useLanguage();
  const result = useMemo(
    () =>
      "coins" in data && turn.action !== "summary" && turn.action !== "metrics"
        ? marketQuery(turn.question, data.coins, turn.action)
        : null,
    [turn, data],
  );
  function lookup({ table, insight, kpis }: DashboardData) {
    if (turn.action === "summary")
      return [...insight.bullets, insight.disclaimer]
        .filter(Boolean)
        .join(" · ");
    if (turn.action === "metrics")
      return kpis
        .map(
          (k) =>
            k.label +
            " " +
            k.value.toLocaleString(current.locale) +
            " " +
            (k.unit ?? ""),
        )
        .join(" · ");
    const query = turn.question.trim().toLocaleLowerCase(current.locale);
    const matches = table.rows.filter((row) =>
      table.columns.some((c) =>
        String(row[c.key]).toLocaleLowerCase(current.locale).includes(query),
      ),
    );
    return (
      matches
        .slice(0, 5)
        .map((row) =>
          table.columns
            .map((c) => c.label + " " + String(row[c.key]))
            .join(" · "),
        )
        .join("\n") || t("contexts.empty")
    );
  }
  const kind = result?.kind ?? "help";
  const text =
    "table" in data
      ? lookup(data)
      : kind === "help"
        ? t("agent.help")
        : kind === "compare"
          ? t("agent.compareAssets")
          : t(`agent.${kind}Title`);

  return (
    <li className="space-y-4">
      <p className="ms-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-cyan-500/10 px-4 py-2.5 whitespace-pre-wrap wrap-anywhere motion-safe:animate-in motion-safe:slide-in-from-bottom-2 motion-safe:blur-in-sm">
        <span className="sr-only">{t("agent.you")} </span>
        {turn.question}
      </p>
      <div className="flex items-start gap-2.5">
        <AssistantOrb size={24} active={typing} />
        <div className="min-w-0 flex-1" aria-busy={typing}>
          {typing ? (
            <TypedReply key={text} text={text} onComplete={onComplete} />
          ) : (
            <p className="leading-relaxed whitespace-pre-line">{text}</p>
          )}
        </div>
      </div>
      {!typing && result && "coins" in data && result.rows.length > 0 && (
        <AssetCards rows={result.rows} history={data.history} label={text} />
      )}
    </li>
  );
});
