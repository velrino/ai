import {
  Check,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  RotateCcw,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/shared/language/language";
import { cn } from "@/lib/utils";
import type { Panel } from "../adapters/hooks/use-panel";
import { defaults } from "../domain/panel";

const modes = [
  ["right", PanelRight],
  ["left", PanelLeft],
  ["float", PictureInPicture2],
] as const;

export function PanelMenu({ panel }: { panel: Panel }) {
  const { t } = useLanguage();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          title={t("agent.layout")}
          aria-label={t("agent.layout")}
        >
          <Settings2 />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {modes.map(([placement, Icon]) => (
          <DropdownMenuItem
            className="cursor-pointer"
            key={placement}
            onSelect={() => panel.save({ ...panel.prefs, placement })}
          >
            <Icon />
            {t(`agent.${placement}`)}
            {panel.prefs.placement === placement && (
              <Check className="ms-auto" />
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={() => panel.save(defaults)}
        >
          <RotateCcw />
          {t("agent.reset")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PanelHandles({ panel }: { panel: Panel }) {
  const { t } = useLanguage();
  const { prefs, box, handlers, save } = panel;
  if (prefs.placement !== "float") {
    return (
      <div
        role="separator"
        tabIndex={0}
        aria-label={t("agent.resizeWidth")}
        title={t("agent.resizeWidth")}
        aria-valuemin={340}
        aria-valuemax={box.maxDock}
        aria-valuenow={box.dockWidth}
        aria-orientation="vertical"
        onDoubleClick={() => save({ ...prefs, dockWidth: defaults.dockWidth })}
        className={cn(
          "absolute inset-y-0 z-10 w-2 touch-none cursor-ew-resize hover:bg-cyan-500/25 focus-visible:bg-cyan-500/30",
          prefs.placement === "right" ? "left-0" : "right-0",
        )}
        {...handlers("dock")}
      />
    );
  }
  return (
    <>
      <div
        className="absolute inset-y-7 right-0 w-2 touch-none cursor-ew-resize hover:bg-cyan-500/20"
        {...handlers("width")}
      />
      <div
        className="absolute inset-x-7 bottom-0 h-2 touch-none cursor-ns-resize hover:bg-cyan-500/20"
        {...handlers("height")}
      />
      <button
        type="button"
        aria-label={t("agent.resize")}
        title={t("agent.resize")}
        className="absolute right-0.5 bottom-0.5 grid size-6 touch-none cursor-nwse-resize place-items-center rounded-md text-muted-foreground hover:text-cyan-600"
        {...handlers("both")}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M2 14 14 2M7 14l7-7m-2 7 2-2" />
        </svg>
      </button>
    </>
  );
}
