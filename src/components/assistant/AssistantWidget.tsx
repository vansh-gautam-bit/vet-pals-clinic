import { lazy, Suspense } from "react";
import { MessageCircleQuestion, Sparkles, X } from "lucide-react";
import { useAssistant } from "@/lib/assistant";
import { cn } from "@/lib/utils";

const AssistantPanel = lazy(() => import("@/components/assistant/AssistantPanel"));

export function AssistantWidget() {
  const { open, toggle } = useAssistant();

  return (
    <>
      {open ? (
        <Suspense fallback={null}>
          <AssistantPanel />
        </Suspense>
      ) : null}

      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
        className={cn(
          "group fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full pr-4 pl-3 py-3 text-primary-foreground shadow-[var(--shadow-elevated)] transition-all duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none sm:right-6 sm:bottom-6",
          "gradient-brand",
          open && "pr-3",
        )}
      >
        <span className="relative flex size-6 items-center justify-center">
          {!open ? (
            <span className="absolute inline-flex size-9 animate-ping rounded-full bg-primary/25" />
          ) : null}
          {open ? (
            <X className="size-5" />
          ) : (
            <Sparkles className="size-5 transition-transform duration-300 group-hover:rotate-12" />
          )}
        </span>
        {!open ? (
          <span className="hidden text-sm font-semibold sm:inline">Ask Vet AI</span>
        ) : null}
        {!open ? (
          <MessageCircleQuestion className="size-4 opacity-80 sm:hidden" />
        ) : null}
      </button>
    </>
  );
}
