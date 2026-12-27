"use client";

import * as React from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  Bot,
  LogIn,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";

import { RecommendedDoctors } from "@/components/ai-assistant/RecommendedDoctors";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { chatService } from "@/services/chat.service";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type {
  ChatConversationEntry,
  ChatMessage,
} from "@/types/chat";

/** Shown until the user starts a conversation. */
const SUGGESTED_QUESTIONS = [
  "I have a headache. Which doctor should I visit?",
  "I have a fever. What should I do?",
  "Which specialist treats heart problems?",
  "I have stomach pain. Which department should I choose?",
  "What are the symptoms of diabetes?",
] as const;

const WELCOME_MESSAGE =
  "Hello! I'm the CareSync AI Health Assistant. Tell me what you're feeling and I'll help you understand possible causes, suggest the right medical department, and recommend verified specialists from CareSync.";

const DISCLAIMER =
  "I provide general health information only — I don't diagnose, prescribe, or replace a qualified doctor.";

const MAX_INPUT_LENGTH = 4000;

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`;

const toHistoryEntry = (message: ChatMessage): ChatConversationEntry => ({
  role: message.role,
  content: message.content,
});

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

/** Turns axios/API failures into a message that is safe to show in chat. */
const describeError = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Your session has expired. Please sign in again to keep chatting.";
    }

    if (!error.response) {
      return "Cannot reach the CareSync server right now. Check your connection and try again.";
    }
  }

  return getApiErrorMessage(
    error,
    "Something went wrong while getting a reply. Please try again.",
  );
};

interface AiAssistantChatProps {
  /** Signed-in user's email, used to pin the cached Better Auth JWT. */
  email?: string;
}

export function AiAssistantChat({ email }: AiAssistantChatProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const hasMessages = messages.length > 0;

  // Keep the newest message in view whenever the thread or the typing state
  // changes, without yanking the view while the user scrolls upward.
  React.useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  const resizeTextarea = React.useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
  }, []);

  const resetInputHeight = React.useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) textarea.style.height = "";
  }, []);

  /**
   * History for the next request: failed turns are excluded so a retry never
   * feeds an error stub back into the model.
   */
  const buildHistory = React.useCallback(
    (source: ChatMessage[]): ChatConversationEntry[] =>
      source.filter((message) => !message.failed).map(toHistoryEntry),
    [],
  );

  const requestReply = React.useCallback(
    async (content: string, history: ChatConversationEntry[]) => {
      setIsSending(true);

      try {
        const response = await chatService.sendMessage(
          email,
          content,
          history,
        );
        const data = response.data;

        setMessages((previous) => [
          ...previous,
          {
            id: createId(),
            role: "assistant",
            content: data.reply,
            createdAt: Date.now(),
            doctors: data.doctors ?? [],
            recommendedDepartments: data.recommendedDepartments ?? [],
          },
        ]);
      } catch (error) {
        setMessages((previous) => [
          ...previous,
          {
            id: createId(),
            role: "assistant",
            content: describeError(error),
            createdAt: Date.now(),
            failed: true,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [email],
  );

  const handleSend = React.useCallback(
    (rawText: string) => {
      const content = rawText.trim();

      if (!content || isSending) return;

      const history = buildHistory(messages);

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: "user",
          content,
          createdAt: Date.now(),
        },
      ]);
      setInput("");
      resetInputHeight();

      void requestReply(content, history);
    },
    [buildHistory, isSending, messages, requestReply, resetInputHeight],
  );

  /** Re-sends the message that produced the failed assistant bubble. */
  const handleRetry = React.useCallback(
    (failedId: string) => {
      if (isSending) return;

      const failedIndex = messages.findIndex(
        (message) => message.id === failedId,
      );
      if (failedIndex < 0) return;

      const preceding = messages.slice(0, failedIndex);
      const userMessage = [...preceding]
        .reverse()
        .find((message) => message.role === "user");
      if (!userMessage) return;

      const history = preceding
        .filter(
          (message) => !message.failed && message.id !== userMessage.id,
        )
        .map(toHistoryEntry);

      setMessages((previous) =>
        previous.filter((message) => !message.failed),
      );

      void requestReply(userMessage.content, history);
    },
    [isSending, messages, requestReply],
  );

  const handleReset = React.useCallback(() => {
    if (isSending) return;

    setMessages([]);
    setInput("");
    resetInputHeight();
    textareaRef.current?.focus();
  }, [isSending, resetInputHeight]);

  const handleSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      handleSend(input);
    },
    [handleSend, input],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.nativeEvent.isComposing
      ) {
        event.preventDefault();
        handleSend(input);
      }
    },
    [handleSend, input],
  );

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(event.target.value.slice(0, MAX_INPUT_LENGTH));
      resizeTextarea();
    },
    [resizeTextarea],
  );

  return (
    <div className="flex h-[calc(100vh-13rem)] max-h-[840px] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,37,40,0.04),0_18px_40px_-28px_rgba(8,89,92,0.45)]">
      <ChatHeader
        isSending={isSending}
        onNewChat={handleReset}
        canReset={!isSending}
      />

      {/* Chat area */}
      <div
        ref={scrollRef}
        aria-live="polite"
        aria-busy={isSending}
        className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          {!hasMessages && (
            <WelcomeState onPickQuestion={handleSend} disabled={isSending} />
          )}

          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onRetry={handleRetry}
              retryDisabled={isSending}
            />
          ))}

          {isSending && <TypingIndicator />}
        </div>
      </div>

      {/* Message input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border/70 bg-card px-4 py-3 sm:px-6"
      >
        <div className="mx-auto w-full max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-background px-3 py-2 transition-colors focus-within:border-primary/50 focus-within:ring-3 focus-within:ring-ring/30">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              rows={1}
              maxLength={MAX_INPUT_LENGTH}
              placeholder="Describe your symptoms or ask a health question..."
              aria-label="Message the AI Health Assistant"
              className="max-h-36 min-h-10 flex-1 resize-none border-0 bg-transparent px-1 py-1.5 text-sm shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-0"
            />

            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={isSending || !input.trim()}
              className="h-9 w-9 shrink-0 rounded-xl"
            >
              {isSending ? (
                <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Send aria-hidden="true" className="size-4" />
              )}
            </Button>
          </div>

          <p className="mt-1.5 px-1 text-[11px] leading-relaxed text-muted-foreground">
            Enter to send · Shift + Enter for a new line · General health
            information only, not a medical diagnosis.
          </p>
        </div>
      </form>
    </div>
  );
}

/** Title, live status, description and conversation controls. */
function ChatHeader({
  isSending,
  onNewChat,
  canReset,
}: {
  isSending: boolean;
  onNewChat: () => void;
  canReset: boolean;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-secondary/30 px-4 py-3.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15"
        >
          <Bot className="size-5" />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-base font-bold tracking-tight text-foreground">
              AI Health Assistant
            </h1>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full bg-emerald-500",
                  isSending ? "animate-ping" : "animate-pulse",
                )}
              />
              {isSending ? "Typing" : "Online"}
            </span>
          </div>

          <p className="truncate text-xs text-muted-foreground">
            Your intelligent healthcare companion
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onNewChat}
          disabled={!canReset}
          className="h-9 rounded-xl"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">New Chat</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onNewChat}
          disabled={!canReset}
          className="h-9 rounded-xl text-muted-foreground"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          <span className="hidden md:inline">Clear Conversation</span>
        </Button>
      </div>
    </header>
  );
}

/** First-run greeting plus one-tap suggested questions. */
function WelcomeState({
  onPickQuestion,
  disabled,
}: {
  onPickQuestion: (question: string) => void;
  disabled: boolean;
}) {
  return (
    <>
      <div className="flex gap-2.5 sm:gap-3">
        <AssistantAvatar />

        <div className="min-w-0 max-w-[min(100%,44rem)]">
          <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-border bg-muted/60 px-4 py-3 text-sm leading-relaxed text-foreground">
            {WELCOME_MESSAGE}
          </div>

          <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">
            {DISCLAIMER}
          </p>
        </div>
      </div>

      <div className="pl-0 sm:pl-11">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
          Suggested questions
        </p>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => onPickQuestion(question)}
              disabled={disabled}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/15"
    >
      <Bot className="size-4" />
    </span>
  );
}

/** One chat turn: user messages sit right, assistant messages sit left. */
function MessageBubble({
  message,
  onRetry,
  retryDisabled,
}: {
  message: ChatMessage;
  onRetry: (failedId: string) => void;
  retryDisabled: boolean;
}) {
  const time = formatTime(message.createdAt);

  if (message.role === "user") {
    return (
      <div className="flex animate-in fade-in-0 slide-in-from-bottom-2 justify-end duration-300">
        <div className="max-w-[min(100%,44rem)]">
          <div className="whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">
            {message.content}
          </div>

          <p className="mt-1.5 px-1 text-right text-[11px] text-muted-foreground">
            {time}
          </p>
        </div>
      </div>
    );
  }

  if (message.failed) {
    return (
      <div className="flex animate-in fade-in-0 slide-in-from-bottom-2 gap-2.5 duration-300 sm:gap-3">
        <span
          aria-hidden="true"
          className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/20"
        >
          <AlertCircle className="size-4" />
        </span>

        <div className="min-w-0 max-w-[min(100%,44rem)]">
          <div
            role="alert"
            className="rounded-2xl rounded-tl-sm border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-foreground"
          >
            {message.content}
          </div>

          <div className="mt-1.5 flex items-center gap-3 px-1">
            <span className="text-[11px] text-muted-foreground">{time}</span>

            <button
              type="button"
              onClick={() => onRetry(message.id)}
              disabled={retryDisabled}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw aria-hidden="true" className="size-3" />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex animate-in fade-in-0 slide-in-from-bottom-2 gap-2.5 duration-300 sm:gap-3">
      <AssistantAvatar />

      <div className="min-w-0 max-w-[min(100%,44rem)] flex-1">
        <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-border bg-muted/60 px-4 py-3 text-sm leading-relaxed text-foreground">
          {message.content}
        </div>

        {(message.doctors?.length || 0) > 0 ||
        (message.recommendedDepartments?.length || 0) > 0 ? (
          <RecommendedDoctors
            doctors={message.doctors ?? []}
            departments={message.recommendedDepartments ?? []}
          />
        ) : null}

        <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">{time}</p>
      </div>
    </div>
  );
}

/** Animated "assistant is typing" placeholder. */
function TypingIndicator() {
  return (
    <div
      className="flex animate-in fade-in-0 slide-in-from-bottom-1 gap-2.5 duration-200 sm:gap-3"
      aria-label="Assistant is typing"
    >
      <AssistantAvatar />

      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border bg-muted/60 px-4 py-3.5">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              "size-1.5 animate-bounce rounded-full bg-muted-foreground/70",
              index === 1 && "[animation-delay:-0.15s]",
              index === 2 && "[animation-delay:-0.3s]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** Gate: the assistant is available to every signed-in CareSync role. */
export function AiAssistantGate() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading the AI Health Assistant"
        className="flex h-[calc(100vh-13rem)] max-h-[840px] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-xl" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>

        <div className="flex-1 space-y-4 px-4 py-6 sm:px-6">
          <Skeleton className="h-20 w-3/4 rounded-2xl" />
          <Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" />
          <Skeleton className="h-20 w-2/3 rounded-2xl" />
        </div>

        <div className="border-t border-border/70 px-4 py-4 sm:px-6">
          <Skeleton className="mx-auto h-14 max-w-3xl rounded-2xl" />
        </div>
      </div>
    );
  }

  const user = session?.user;

  if (!user) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <ShieldCheck aria-hidden="true" className="size-7" />
        </span>

        <h1 className="mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Sign in to use the AI Health Assistant
        </h1>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          The assistant is available to every CareSync account — patients,
          doctors and administrators. Sign in to describe your symptoms and get
          guidance on the right department and verified specialists.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/sign-in"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <LogIn aria-hidden="true" className="size-4" />
            Sign In
          </Link>

          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <UserRound aria-hidden="true" className="size-4" />
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return <AiAssistantChat email={user.email ?? undefined} />;
}
