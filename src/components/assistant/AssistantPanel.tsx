import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, PawPrint, Send, Sparkles, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssistantMarkdown } from "@/components/assistant/AssistantMarkdown";
import { useAssistant, type AssistantMessage } from "@/lib/assistant";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Show all owners",
  "Find owner Ram",
  "Show all pets",
  "Show today's visits",
  "Create a Labrador named Bruno for Ram",
  "Add a vaccination visit",
  "Help me manage my clinic",
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label="Copy response"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:bg-muted hover:text-foreground focus-visible:opacity-100"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-card/80 px-4 py-3 shadow-sm">
      <span className="flex gap-1">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-primary/70"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      <span className="text-xs text-muted-foreground">Assistant is thinking…</span>
    </div>
  );
}

function MessageRow({ message }: { message: AssistantMessage }) {
  const isUser = message.role === "user";
  return (
    <div
      className={cn(
        "group flex animate-rise gap-2.5",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
          isUser ? "bg-secondary text-secondary-foreground" : "gradient-brand text-primary-foreground",
        )}
      >
        {isUser ? <PawPrint className="size-3.5" /> : <Sparkles className="size-3.5" />}
      </span>
      <div className={cn("flex min-w-0 max-w-[85%] flex-col", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 shadow-sm",
            isUser
              ? "rounded-tr-sm bg-primary text-primary-foreground"
              : message.error
                ? "rounded-tl-sm border border-destructive/30 bg-destructive/10 text-foreground"
                : "rounded-tl-sm border border-border bg-card text-card-foreground",
          )}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          ) : (
            <AssistantMarkdown content={message.content} />
          )}
        </div>
        {!isUser ? <CopyButton text={message.content} /> : null}
      </div>
    </div>
  );
}

export default function AssistantPanel() {
  const { setOpen, messages, isSending, send, clear } = useAssistant();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = messages.length === 0;
  const suggestions = useMemo(() => SUGGESTIONS, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const submit = (text: string) => {
    if (!text.trim() || isSending) return;
    setInput("");
    void send(text);
    inputRef.current?.focus();
  };

  return (
    <div
      role="dialog"
      aria-label="Vet AI Assistant"
      className="fixed inset-x-3 bottom-3 z-50 flex max-h-[85dvh] flex-col overflow-hidden rounded-3xl border border-border/70 bg-card/85 shadow-[var(--shadow-elevated)] backdrop-blur-xl animate-rise sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(640px,80dvh)] sm:w-[420px]"
    >
      {/* Header */}
      <div className="relative shrink-0 overflow-hidden border-b border-border/70">
        <div className="gradient-brand absolute inset-0 opacity-95" />
        <div className="relative flex items-center gap-3 px-4 py-3.5 text-primary-foreground">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Sparkles className="size-4.5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Vet AI Assistant</p>
            <p className="text-xs text-primary-foreground/80">
              {isSending ? "Typing…" : "Ask about owners, pets & visits"}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear conversation"
              onClick={clear}
              disabled={isEmpty}
              className="size-8 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground disabled:opacity-40"
            >
              <Trash2 className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close assistant"
              onClick={() => setOpen(false)}
              className="size-8 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Conversation */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {isEmpty ? (
          <div className="flex animate-rise flex-col items-center gap-3 py-6 text-center">
            <span className="gradient-brand flex size-14 items-center justify-center rounded-2xl text-primary-foreground shadow-[var(--shadow-card)]">
              <Sparkles className="size-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                How can I help at the clinic today?
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ask about patients, owners or visits — or pick a suggestion below.
              </p>
            </div>
          </div>
        ) : (
          messages.map((m) => <MessageRow key={m.id} message={m} />)
        )}
        {isSending ? (
          <div className="flex animate-rise gap-2.5">
            <span className="gradient-brand mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-primary-foreground">
              <Sparkles className="size-3.5" />
            </span>
            <TypingIndicator />
          </div>
        ) : null}
      </div>

      {/* Suggestions */}
      <div className="shrink-0 px-4 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={isSending}
              onClick={() => submit(s)}
              className="shrink-0 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-foreground disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <form
        className="shrink-0 border-t border-border/70 bg-background/60 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-card px-3 py-2 shadow-sm transition-colors focus-within:border-primary/50">
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(input);
              }
            }}
            placeholder="Message the assistant…  (Shift + Enter for a new line)"
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!input.trim() || isSending}
            className="size-9 shrink-0 rounded-xl"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
