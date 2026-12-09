"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/client";

type Message = { role: "user" | "model"; text: string };

const STARTERS = [
  "How do I book a ride?",
  "How does online payment work?",
  "How can I become a driver?",
];

export default function RideSupportChat() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hi! I’m RYDEX’s ride assistant. Ask about booking, tracking, payments, or becoming a driver. I can’t view your personal ride details.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, open]);

  async function send(event?: FormEvent<HTMLFormElement>, suggested?: string) {
    event?.preventDefault();
    const text = (suggested ?? draft).trim();
    if (!text || busy) return;

    const nextMessages = [...messages, { role: "user" as const, text }];
    setBusy(true);
    setError("");
    try {
      const { reply } = await api<{ reply: string }>("/api/chat", {
        body: { messages: nextMessages.slice(-12) },
      });
      setMessages([...nextMessages, { role: "model", text: reply }]);
      setDraft("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-4 z-[1200] sm:right-6">
      {open && (
        <section
          aria-label="RYDEX ride assistant"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-gray-950 px-4 py-3 text-white">
            <div>
              <p className="font-bold">RYDEX assistant</p>
              <p className="text-xs text-gray-300">AI-powered ride support</p>
            </div>
            <button type="button" aria-label="Close ride assistant" onClick={() => setOpen(false)} className="rounded-full px-3 py-1 text-xl text-gray-300 hover:bg-white/10 hover:text-white">
              ×
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((message, index) => (
              <p
                key={`${index}-${message.role}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto rounded-br-md bg-gray-950 text-white"
                    : "mr-auto rounded-bl-md bg-gray-100 text-gray-900"
                }`}
              >
                {message.text}
              </p>
            ))}
            {busy && <p className="text-sm text-gray-500">Thinking…</p>}
            {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
            {messages.length === 1 && !busy && (
              <div className="flex flex-wrap gap-2 pt-1">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={busy}
                    onClick={() => void send(undefined, starter)}
                    className="rounded-full border border-gray-200 px-3 py-2 text-left text-xs text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <p className="px-4 pb-2 text-[11px] leading-relaxed text-gray-500">
            Messages are sent to Google Gemini. Don’t share passwords, ride codes, or payment details.
          </p>
          <form onSubmit={(event) => void send(event)} className="flex gap-2 border-t border-gray-100 p-3">
            <input
              aria-label="Message the ride assistant"
              className="input min-w-0 flex-1"
              maxLength={1200}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question…"
            />
            <button className="btn-primary rounded-xl px-4" disabled={busy || !draft.trim()} type="submit">
              Send
            </button>
          </form>
        </section>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close ride assistant" : "Open ride assistant"}
        onClick={() => setOpen(!open)}
        className="ml-auto flex h-14 items-center gap-2 rounded-full bg-gray-950 px-5 text-sm font-bold text-white shadow-xl transition hover:bg-gray-800"
      >
        <span aria-hidden="true">✦</span>
        {open ? "Close assistant" : "Ride assistant"}
      </button>
    </div>
  );
}
