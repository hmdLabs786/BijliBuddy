"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Send, Volume2, X } from "lucide-react";
import { postChat, speakText } from "@/lib/api-client";
import type { ExplainLanguage } from "@/lib/validation";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "gemini" | "fallback";
}

interface BijliCopilotProps {
  language: ExplainLanguage;
  context: {
    utility: string;
    feeder: string;
    billSummary: string;
    applianceSummary: string;
    meterPace: string;
  };
}

const QUICK_PROMPTS = [
  "How do I cut Rs 2,500?",
  "Why did my bill jump?",
  "Best time to run motor?",
];

export function BijliCopilot({ language, context }: BijliCopilotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        language === "ur"
          ? "السلام علیکم! میں بجلی AI ہوں۔ اپنے بل، سلیب یا بچت کے بارے میں کچھ بھی پوچھیں۔"
          : language === "en"
            ? "Assalam-o-Alaikum! I'm Bijli AI. Ask me anything about your bill, NEPRA slabs, or ways to save."
            : "Assalam-o-Alaikum! Main Bijli AI hoon. Apne bill, slab ya bijli bachane ke tareeqay poochein.",
      source: "fallback",
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await postChat({ message: query, language, context });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.reply,
          source: res.source,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Could not reach Bijli AI right now. Try again in a moment.",
          source: "fallback",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button (positioned above mobile dock) */}
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-22 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-lcd px-5 text-sm font-bold text-on-lcd shadow-dock lg:bottom-6 lg:right-6"
        aria-label="Open Bijli AI Copilot"
      >
        <Sparkles className="h-4 w-4 text-primary" />
        <span>Ask Bijli AI</span>
      </motion.button>

      {/* Animated Copilot Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="fixed bottom-36 right-4 z-50 flex max-h-[68vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-[26px] bg-surface shadow-[0_18px_50px_rgba(24,24,27,0.22)] lg:bottom-22 lg:right-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-lcd px-5 py-4 text-on-lcd">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="font-display text-sm font-bold">Bijli AI Copilot</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Close Bijli AI"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary font-medium text-on-primary"
                        : "bg-surface-elevated text-on-surface"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === "assistant" && (
                    <div className="mt-1 flex items-center gap-2 px-1">
                      <span className="rounded-full bg-surface-elevated px-2 py-0.5 text-[10px] font-bold text-on-surface-muted">
                        {m.source === "gemini" ? "Gemini AI" : "Offline Fallback"}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(m.text, language)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline"
                      >
                        <Volume2 className="h-3 w-3" />
                        Suno
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="inline-block rounded-[16px] bg-surface-elevated px-3.5 py-2 text-xs text-on-surface-muted">
                  Thinking…
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 rounded-full bg-surface-elevated px-3 py-1.5 text-[11px] font-semibold text-on-surface transition-colors hover:bg-primary-container"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-outline-subtle p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your bill…"
                className="min-h-10 flex-1 rounded-full bg-surface-elevated px-4 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
