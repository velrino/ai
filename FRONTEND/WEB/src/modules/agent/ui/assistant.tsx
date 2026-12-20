"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowLeft, Settings2, Trash2, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/lib/utils";
import type { DashboardData } from "@/shared/dashboard/use-domain-data";
import { useLanguage } from "@/shared/language/language";
import { AssistantMessage, type Turn } from "./assistant-message";
import { AssistantComposer } from "./assistant-composer";
import { AssistantOrb } from "./assistant-orb";
import { usePanel } from "../adapters/hooks/use-panel";
import { PanelOptions } from "./panel-options";
import { PanelHandles } from "./panel-controls";
import { AssistantPrompts } from "./assistant-prompts";

export function Assistant({ dashboard }: { dashboard: DashboardData }) {
  const { t, current } = useLanguage();
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState(false);
  const gear = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const panel = usePanel();
  function switchView(show: boolean) {
    setOptions(show);
    requestAnimationFrame(() =>
      (show ? back : gear).current?.focus({ preventScroll: true }),
    );
  }
  const { placement } = panel.prefs;
  const floating = placement === "float" && !mobile;
  const { width, height, x, y, dockWidth } = panel.box;
  const [typing, setTyping] = useState(false);
  const finishTyping = useCallback(() => setTyping(false), []);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [suggestions, setSuggestions] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const followReply = useRef(true);
  const body = useRef<HTMLDivElement>(null);
  const market = "market" in dashboard.series ? dashboard.series.market : null;
  const name = market ? t("agent.name") : t("contexts.assistant");
  const openLabel = market ? t("agent.open") : name;
  const date =
    market &&
    new Date(market.asOf).toLocaleDateString(current.locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  const showPrompts = suggestions || draft.trim() === "/";

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "j" ||
        event.altKey ||
        event.shiftKey ||
        event.repeat ||
        event.isComposing
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        !event.target.closest("[data-agent-panel]") &&
        event.target.closest(
          "input, textarea, select, [contenteditable=true], [role=dialog]",
        )
      )
        return;
      event.preventDefault();
      setOpen((value) => !value);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      if (body.current && followReply.current)
        body.current.scrollTop = body.current.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, turns, showPrompts, typing]);

  function clearConversation() {
    setTurns([]);
    setTyping(false);
    setDraft("");
    setSuggestions(false);
    setOptions(false);
    requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  }

  function send(turn: Turn) {
    if (!turn.question.trim()) return;
    followReply.current = true;
    setTyping(
      panel.prefs.animateReplies &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setTurns((previous) => [...previous, turn]);
    setSuggestions(false);
    setDraft("");
    input.current?.focus();
  }

  useEffect(() => {
    if (!open) {
      setTyping(false);
      setOptions(false);
      followReply.current = true;
    }
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen} modal={mobile}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label={openLabel}
              aria-keyshortcuts="Control+j Meta+j"
              className={cn(
                "fixed end-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 rounded-full shadow-[0_6px_24px_#0891b24d] outline-offset-4 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-cyan-500 motion-reduce:transition-none",
                open && "hidden",
              )}
            >
              <AssistantOrb />
            </button>
          </Dialog.Trigger>
        </TooltipTrigger>
        <TooltipContent side="left" sideOffset={10}>
          {openLabel}
        </TooltipContent>
      </Tooltip>
      <Dialog.Portal container={mobile ? undefined : panel.container}>
        {mobile && (
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        )}
        <Dialog.Content
          data-agent-panel=""
          onEscapeKeyDown={(event) => {
            if (options) {
              event.preventDefault();
              switchView(false);
            }
          }}
          onOpenAutoFocus={(e) => {
            if (!mobile) {
              e.preventDefault();
              input.current?.focus();
            }
          }}
          onInteractOutside={(e) => {
            if (!mobile) e.preventDefault();
          }}
          data-placement={mobile ? "mobile" : placement}
          style={
            mobile
              ? undefined
              : floating
                ? { width, height, left: x, top: y }
                : { width: dockWidth }
          }
          className={cn(
            "z-40 flex shrink-0 flex-col overflow-hidden bg-background text-foreground outline-none motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in",
            mobile
              ? "fixed inset-x-0 bottom-0 z-50 h-dvh"
              : floating
                ? "fixed rounded-2xl border shadow-2xl [&_form]:mb-6"
                : "fixed top-0 h-dvh self-start shadow-lg min-[1101px]:sticky min-[1101px]:shadow-none",
            !mobile &&
              placement === "right" &&
              "order-last right-0 border-l motion-safe:data-[state=open]:slide-in-from-right-4",
            !mobile &&
              placement === "left" &&
              "left-0 border-r motion-safe:data-[state=open]:slide-in-from-left-4",
          )}
        >
          <header
            className={cn(
              "flex items-center gap-1 border-b px-4 py-3",
              floating &&
                "touch-none cursor-grab select-none active:cursor-grabbing",
            )}
            {...(floating ? panel.handlers("move") : {})}
            tabIndex={floating ? 0 : undefined}
            title={floating ? t("agent.move") : undefined}
          >
            {options ? (
              <Button
                ref={back}
                variant="ghost"
                size="icon"
                aria-label={t("agent.back")}
                title={t("agent.back")}
                onClick={() => switchView(false)}
              >
                <ArrowLeft />
              </Button>
            ) : (
              <AssistantOrb size={32} active={typing} />
            )}
            <div className="ms-2 min-w-0 flex-1">
              <Dialog.Title className="text-sm font-semibold">
                {options ? t("agent.layout") : name}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground">
                {options
                  ? t("agent.optionsHint")
                  : date
                    ? t("agent.snapshot", { date })
                    : dashboard.series.overview.title}
              </Dialog.Description>
            </div>
            {!options && !!turns.length && (
              <Button
                variant="ghost"
                size="icon"
                title={t("agent.clear")}
                aria-label={t("agent.clear")}
                onClick={clearConversation}
              >
                <Trash2 />
              </Button>
            )}
            {!options && (
              <Button
                ref={gear}
                variant="ghost"
                size="icon"
                title={t("agent.layout")}
                aria-label={t("agent.layout")}
                onClick={() => switchView(true)}
              >
                <Settings2 />
              </Button>
            )}
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("close")}
                title={t("close")}
              >
                <X />
              </Button>
            </Dialog.Close>
          </header>
          {options && (
            <PanelOptions
              panel={panel}
              mobile={mobile}
              canClear={!!turns.length || !!draft}
              onClear={clearConversation}
            />
          )}
          <div className={options ? "hidden" : "contents"}>
            <div
              ref={body}
              onScroll={({ currentTarget: el }) => {
                if (el.clientHeight)
                  followReply.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 32;
              }}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {turns.length === 0 ? (
                <div className="mx-auto flex min-h-full max-w-sm flex-col items-center justify-center gap-5">
                  <AssistantOrb size={92} />
                  <div className="text-center">
                    <h2 className="text-2xl font-semibold tracking-tight">
                      {t("agent.welcome")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {market ? t("agent.intro") : t("contexts.ask")}
                    </p>
                  </div>
                  {panel.prefs.welcomePrompts && (
                    <AssistantPrompts market={!!market} onSend={send} />
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <ol
                    role="log"
                    aria-label={name}
                    className="space-y-6 text-sm"
                  >
                    {turns.map((turn, index) => (
                      <AssistantMessage
                        key={index}
                        turn={turn}
                        data={market ?? dashboard}
                        typing={typing && index === turns.length - 1}
                        onComplete={finishTyping}
                      />
                    ))}
                  </ol>
                  {showPrompts && (
                    <AssistantPrompts market={!!market} onSend={send} />
                  )}
                </div>
              )}
            </div>
            <AssistantComposer
              placeholder={
                market ? t("agent.placeholder") : t("contexts.search")
              }
              input={input}
              draft={draft}
              setDraft={setDraft}
              started={turns.length > 0 || !panel.prefs.welcomePrompts}
              enterToSend={panel.prefs.enterToSend}
              showPrompts={showPrompts}
              setSuggestions={setSuggestions}
              send={send}
            />
          </div>
          {!mobile && <PanelHandles panel={panel} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
