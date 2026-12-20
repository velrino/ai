import {
  ArrowUpRight,
  ChartColumn,
  GitCompareArrows,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useLanguage } from "@/shared/language/language";
import { shortcuts, type Shortcut } from "../domain/market-query";
import type { Turn } from "./assistant-message";

const icons = {
  gainers: TrendingUp,
  losers: TrendingDown,
  volume: ChartColumn,
  compare: GitCompareArrows,
};

export function AssistantPrompts({ onSend }: { onSend: (turn: Turn) => void }) {
  const { t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("agent.prompts")}
      className="grid w-full gap-2"
    >
      {shortcuts.map((action: Shortcut) => {
        const Icon = icons[action];
        const question = t(`agent.${action}`);
        return (
          <Button
            key={action}
            variant="outline"
            className="h-auto min-h-11 justify-start gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-normal whitespace-normal"
            onClick={() => onSend({ question, action })}
          >
            <Icon className="text-cyan-700 dark:text-cyan-300" />
            {question}
            <ArrowUpRight className="ms-auto text-muted-foreground" />
          </Button>
        );
      })}
    </div>
  );
}
