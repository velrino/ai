import type { RefObject } from "react";
import { ArrowUp, LayoutGrid } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useLanguage } from "@/shared/language/language";
import type { Turn } from "./assistant-message";

type ComposerProps = {
  placeholder: string;
  input: RefObject<HTMLTextAreaElement | null>;
  draft: string;
  setDraft: (value: string) => void;
  started: boolean;
  enterToSend: boolean;
  showPrompts: boolean;
  setSuggestions: (value: boolean) => void;
  send: (turn: Turn) => void;
};

export function AssistantComposer({
  placeholder,
  input,
  draft,
  setDraft,
  started,
  enterToSend,
  showPrompts,
  setSuggestions,
  send,
}: ComposerProps) {
  const { t } = useLanguage();
  return (
    <form
      className="mx-4 mb-[max(1rem,env(safe-area-inset-bottom))] flex items-end gap-1 rounded-2xl border bg-muted/40 p-2 focus-within:ring-2 focus-within:ring-cyan-500/60"
      onSubmit={(event) => {
        event.preventDefault();
        if (draft.trim() !== "/") send({ question: draft.trim() });
      }}
    >
      <textarea
        ref={input}
        rows={1}
        maxLength={2000}
        aria-label={placeholder}
        placeholder={placeholder}
        className="max-h-32 min-h-8 min-w-0 flex-1 field-sizing-content resize-none bg-transparent px-2 py-1 outline-none placeholder:text-muted-foreground md:text-sm"
        value={draft}
        onChange={(e) => {
          setSuggestions(false);
          setDraft(e.target.value);
        }}
        onKeyDown={(event) => {
          if (
            enterToSend &&
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      {started && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("agent.suggestions")}
          title={t("agent.suggestions")}
          aria-expanded={showPrompts}
          onClick={() => {
            if (draft.trim() === "/") setDraft("");
            setSuggestions(!showPrompts);
            input.current?.focus();
          }}
        >
          <LayoutGrid />
        </Button>
      )}
      <Button
        type="submit"
        size="icon"
        aria-label={t("agent.send")}
        disabled={!draft.trim() || draft.trim() === "/"}
        className="rounded-full bg-cyan-700 text-white hover:bg-cyan-800 dark:bg-cyan-300 dark:text-cyan-950 dark:hover:bg-cyan-200"
      >
        <ArrowUp />
      </Button>
    </form>
  );
}
