"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Bot, RotateCcw, Send, X } from "lucide-react";
import { conditionLabel, formatPrice } from "@/lib/format";

type Card = { _id: string; title: string; price: number; condition: string; location: string; image?: string; category?: string };
type Msg = { role: "user" | "assistant"; text: string; cards?: Card[]; error?: boolean };

const API = process.env.NEXT_PUBLIC_API_URL;

const SUGGESTIONS = [
  "I need a used phone under 30000 in Dhaka",
  "Show me furniture under 20000",
  "How do payments work?",
  "How do I become a seller?",
];

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  async function send(text: string, history: Msg[] = messages) {
    const clean = text.trim();
    if (!clean || loading) return;

    const next: Msg[] = [...history, { role: "user", text: clean }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => !m.error).slice(-10).map(({ role, text: t }) => ({ role, text: t })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.errors?.[0]?.message ?? json.message ?? "Something went wrong");
      setMessages([...next, { role: "assistant", text: json.data.reply, cards: json.data.listings }]);
    } catch (e) {
      const offline = e instanceof TypeError;
      setMessages([
        ...next,
        { role: "assistant", text: offline ? "I could not reach the server. Check your connection and try again." : (e as Error).message, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    void send(lastUser.text, messages.slice(0, messages.length - 2)); // drop the failed question and its error bubble
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Bechedaw Assistant"
          className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-orange text-charcoal shadow-xl transition hover:scale-110"
        >
          <Bot size={28} />
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            aria-label="Bechedaw Assistant"
            className="fixed bottom-4 right-4 z-50 flex h-[34rem] max-h-[85vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-teal bg-cream shadow-2xl sm:w-96"
          >
            <header className="flex items-center gap-3 bg-navy px-4 py-3 text-cream">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-charcoal"><Bot size={20} /></span>
              <div className="flex-1">
                <p className="font-bold">Bechedaw Assistant</p>
                <p className="text-xs text-cream/80">Find products and get answers</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={22} /></button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.length === 0 && (
                <>
                  <div className="max-w-[90%] rounded-2xl bg-teal/30 p-3 text-sm text-charcoal">
                    Hi! Tell me what you are looking for, with a budget or a place if you like, and I will search real listings. You can also ask how Bechedaw works.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} onClick={() => send(s)} className="rounded-full border border-navy px-3 py-1 text-left text-xs font-semibold text-navy transition hover:bg-navy hover:text-cream">
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}>
                  <div
                    className={`max-w-[90%] whitespace-pre-line rounded-2xl p-3 text-sm ${
                      m.role === "user"
                        ? "bg-navy text-cream"
                        : m.error
                          ? "border border-pink bg-cream text-charcoal"
                          : "bg-teal/30 text-charcoal"
                    }`}
                  >
                    {m.text}
                  </div>

                  {m.error && i === messages.length - 1 && (
                    <button onClick={retry} className="inline-flex items-center gap-1 text-xs font-semibold text-navy underline">
                      <RotateCcw size={12} /> Try again
                    </button>
                  )}

                  {m.cards && m.cards.length > 0 && (
                    <div className="grid w-full gap-2">
                      {m.cards.map((c) => (
                        <Link
                          key={c._id}
                          href={`/listings/${c._id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-teal bg-cream p-2 transition hover:border-navy"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-sm font-bold text-navy">{c.title}</p>
                            <p className="text-sm font-extrabold text-plum">{formatPrice(c.price)}</p>
                            <p className="line-clamp-1 text-xs text-charcoal">{conditionLabel(c.condition)} · {c.location}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex w-16 items-center justify-center gap-1 rounded-2xl bg-teal/30 p-3" aria-label="Assistant is typing">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-navy [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-navy [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-navy" />
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="border-t border-teal p-3">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Ask about products or the platform"
                  aria-label="Message"
                  className="min-w-0 flex-1 rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy"
                />
                <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="btn-primary px-3">
                  <Send size={18} />
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-charcoal">AI can make mistakes. Check listing details before buying.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
