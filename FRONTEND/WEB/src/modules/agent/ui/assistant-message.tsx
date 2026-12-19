import { memo, useMemo } from "react";
import type { IApiDashboard } from "@/shared/api/interfaces/dashboard";
import { useLanguage } from "@/shared/language/language";
import { marketQuery, type Shortcut } from "../domain/market-query";
import { AssistantOrb } from "./assistant-orb";
import { AssetCards } from "./asset-cards";
import { TypedReply } from "./typed-reply";

export type Turn = { question: string; action?: Shortcut };

export const AssistantMessage = memo(function AssistantMessage({
  turn,
  data,
  typing,
  onComplete,
}: {
  turn: Turn;
  data: IApiDashboard;
  typing: boolean;
  onComplete: () => void;
}) {
  const { t } = useLanguage();
  const { kind, rows } = useMemo(
    () => marketQuery(turn.question, data.coins, turn.action),
    [turn, data],
  );
  const text =
    kind === "help"
      ? t("agent.help")
      : kind === "compare"
        ? t("agent.compareAssets")
        : t(`agent.${kind}Title`);

  return (
    <li className="space-y-4">
      <p className="ms-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-cyan-500/10 px-4 py-2.5 whitespace-pre-wrap wrap-anywhere motion-safe:animate-in motion-safe:slide-in-from-bottom-2">
        <span className="sr-only">{t("agent.you")} </span>
        {turn.question}
      </p>
      <div className="flex items-start gap-2.5">
        <AssistantOrb size={24} />
        <div className="min-w-0 flex-1" aria-busy={typing}>
          {typing ? (
            <TypedReply key={text} text={text} onComplete={onComplete} />
          ) : (
            <>
              <p className="leading-relaxed">{text}</p>
              {rows.length > 0 && (
                <AssetCards rows={rows} history={data.history} label={text} />
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
});
