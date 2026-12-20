import {
  Check,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Switch } from "radix-ui";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useLanguage } from "@/shared/language/language";
import type { Panel } from "../adapters/hooks/use-panel";
import { defaults } from "../domain/panel";

const modes = [
  ["right", PanelRight],
  ["left", PanelLeft],
  ["float", PictureInPicture2],
] as const;

function OptionText({ title, hint }: { title: string; hint: string }) {
  return (
    <span className="min-w-0 flex-1 text-left whitespace-normal">
      <span className="block text-sm font-medium">{title}</span>
      <span className="mt-0.5 block text-xs font-normal leading-relaxed text-muted-foreground">
        {hint}
      </span>
    </span>
  );
}

function Preference({
  panel,
  name,
}: {
  panel: Panel;
  name: "welcomePrompts" | "enterToSend" | "animateReplies";
}) {
  const { t } = useLanguage();
  return (
    <label className="flex cursor-pointer items-center gap-3 py-4">
      <OptionText title={t(`agent.${name}`)} hint={t(`agent.${name}Hint`)} />
      <Switch.Root
        aria-label={t(`agent.${name}`)}
        checked={panel.prefs[name]}
        onCheckedChange={(checked) =>
          panel.save({ ...panel.prefs, [name]: checked })
        }
        className="inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-muted-foreground/50 p-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=checked]:bg-primary"
      >
        <Switch.Thumb className="size-4 rounded-full bg-background motion-safe:transition-transform data-[state=checked]:translate-x-4" />
      </Switch.Root>
    </label>
  );
}

export function PanelOptions({
  panel,
  mobile,
  canClear,
  onClear,
}: {
  panel: Panel;
  mobile: boolean;
  canClear: boolean;
  onClear: () => void;
}) {
  const { t } = useLanguage();
  const { enterToSend, animateReplies, welcomePrompts } = panel.prefs;
  return (
    <Tabs defaultValue="panel" className="min-h-0 flex-1 gap-0 px-4 pt-4">
      <TabsList aria-label={t("agent.layout")} className="w-full">
        {(["panel", "chat", "behavior"] as const).map((key) => (
          <TabsTrigger key={key} value={key}>
            {t(`agent.${key}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="panel" className="overflow-y-auto py-4">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">
            {t("agent.position")}
          </legend>
          {mobile && (
            <p className="mb-3 text-sm text-muted-foreground">
              {t("agent.desktop")}
            </p>
          )}
          <div className="divide-y overflow-hidden rounded-xl border">
            {modes.map(([placement, Icon]) => (
              <label
                key={placement}
                className="relative flex cursor-pointer items-center gap-3 p-3 hover:bg-muted/60 has-checked:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset"
              >
                <input
                  type="radio"
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  name="placement"
                  aria-label={t(`agent.${placement}`)}
                  checked={panel.prefs.placement === placement}
                  onChange={() => panel.save({ ...panel.prefs, placement })}
                />
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <OptionText
                  title={t(`agent.${placement}`)}
                  hint={t(`agent.${placement}Hint`)}
                />
                {panel.prefs.placement === placement && (
                  <Check className="size-4 shrink-0" />
                )}
              </label>
            ))}
          </div>
        </fieldset>
        <Button
          variant="ghost"
          className="mt-2 h-auto w-full gap-3 py-3"
          aria-label={t("agent.reset")}
          onClick={() =>
            panel.save({
              ...defaults,
              enterToSend,
              animateReplies,
              welcomePrompts,
            })
          }
        >
          <RotateCcw />
          <OptionText title={t("agent.reset")} hint={t("agent.resetHint")} />
        </Button>
      </TabsContent>
      <TabsContent value="chat" className="divide-y overflow-y-auto">
        <Preference panel={panel} name="welcomePrompts" />
        <div className="flex items-center gap-3 py-4">
          <OptionText title={t("agent.clear")} hint={t("agent.clearHint")} />
          <Button
            variant="outline"
            size="icon"
            disabled={!canClear}
            aria-label={t("agent.clear")}
            onClick={onClear}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      </TabsContent>
      <TabsContent value="behavior" className="divide-y overflow-y-auto">
        <Preference panel={panel} name="enterToSend" />
        <Preference panel={panel} name="animateReplies" />
      </TabsContent>
    </Tabs>
  );
}
