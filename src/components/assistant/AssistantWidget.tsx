"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, RotateCcw, Send, Trash2, X } from "lucide-react";
import { chatAssistant, conditionLabel, money, type AssistantMessage } from "@/lib/api";
import { API_URL } from "@/lib/api";

const SUGGESTIONS = ["Find products under ৳10,000", "Show me used smartphones", "Find laptops in Dhaka", "How can I become a seller?", "How does payment work?"];
const WELCOME: AssistantMessage = { role: "assistant", content: "Hi! I'm KiiLagbe Assistant. I can help you discover products, compare prices, find great deals and understand how KiiLagbe works. What are you looking for today?", ts: Date.now() };

function imgSrc(src?: string | null) { if (!src) return null; return src.startsWith("http") || src.startsWith("data:") ? src : `${API_URL}${src}`; }
const fmtTime = (ts?: number) => ts ? new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

export default function AssistantWidget({ embedded = false }: { embedded?: boolean }) {
  const [open, setOpen] = useState(embedded);
  const [messages, setMessages] = useState<AssistantMessage[]>([WELCOME]);
  const [input, setInput] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [lastFailed, setLastFailed] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  async function send(text?: string) {
    const msg = (text ?? input).trim(); if (!msg || busy) return;
    setInput(""); setError(""); setLastFailed(""); setMessages((m) => [...m, { role: "user", content: msg, ts: Date.now() }]); setBusy(true);
    try {
      const history = messages.slice(-8);
      const r = await chatAssistant(msg, history);
      setMessages((m) => [...m, { role: "assistant", content: r.reply, listings: r.listings, notice: r.notice || null, ts: Date.now() }]);
    } catch { setError("Assistant is temporarily unavailable. Please try again."); setLastFailed(msg); }
    finally { setBusy(false); }
  }
  function clearConversation() { setMessages([{ ...WELCOME, ts: Date.now() }]); setError(""); setLastFailed(""); setInput(""); }

  const panel = (
    <div className={`flex flex-col overflow-hidden bg-card shadow-2xl ${embedded ? "h-[560px] w-full rounded-3xl border" : "fixed bottom-24 right-4 z-[90] h-[520px] w-[calc(100vw-2rem)] max-w-sm rounded-3xl border sm:right-6"}`}>
      <div className="flex items-center gap-3 bg-[#14532D] px-4 py-3 text-white">
        <span className="grid size-9 place-items-center rounded-full bg-white/15"><Bot className="size-5" /></span>
        <div className="flex-1 leading-tight"><p className="font-bold">KiiLagbe Assistant</p><p className="text-xs text-white/70">Real listings · no invented products</p></div>
        <button type="button" aria-label="Clear conversation" title="Clear conversation" onClick={clearConversation} className="grid size-8 place-items-center rounded-full hover:bg-white/15"><Trash2 className="size-4" /></button>
        {!embedded && <button type="button" aria-label="Close assistant" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full hover:bg-white/15"><X className="size-4" /></button>}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-white" : "bg-muted"}`}>
              <p>{m.content}</p>
              {m.ts && <p className={`mt-1 text-[10px] ${m.role === "user" ? "text-white/70" : "text-muted-foreground"}`}>{fmtTime(m.ts)}</p>}
              {m.listings && m.listings.length > 0 && (
                <div className="mt-3 space-y-2">{m.listings.map((l) => (
                  <Link key={l._id} href={`/listings/${l._id}`} onClick={() => !embedded && setOpen(false)} className="flex items-center gap-2.5 rounded-xl bg-card p-2 text-foreground shadow-sm hover:ring-1 hover:ring-primary">
                    {imgSrc(l.images?.[0] || l.image) ? <img src={imgSrc(l.images?.[0] || l.image) as string} alt="" className="size-11 rounded-lg object-cover" /> : <div className="size-11 rounded-lg bg-muted" />}
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{l.title}</span><span className="block text-xs text-muted-foreground">{money(l.price)} · {conditionLabel(l.condition)}{l.location ? ` · ${l.location}` : ""}</span></span>
                  </Link>
                ))}</div>
              )}
              {m.notice && <p className="mt-2 text-[11px] text-muted-foreground">{m.notice}</p>}
            </div>
          </div>
        ))}
        {busy && <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><span className="size-2 animate-bounce rounded-full bg-primary" /><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:120ms]" /><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:240ms]" /> Searching real listings…</p>}
        {error && <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"><span className="flex-1">{error}</span>{lastFailed && <button type="button" onClick={() => send(lastFailed)} className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"><RotateCcw className="size-3" /> Retry</button>}</div>}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 pb-1">{SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => send(s)} className="rounded-full border bg-background px-2.5 py-1 text-xs font-semibold hover:border-primary hover:text-primary">{s}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t p-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about products or how KiiLagbe works…" aria-label="Message KiiLagbe Assistant" className="h-10 min-w-0 flex-1 rounded-full border bg-background px-3.5 text-sm outline-none focus:border-primary" />
        <button type="submit" disabled={busy} aria-label="Send message" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white hover:bg-[#14532D] disabled:opacity-60"><Send className="size-4" /></button>
      </form>
    </div>
  );

  if (embedded) return panel;
  return (
    <>
      {open && panel}
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Open KiiLagbe Assistant" className="fixed bottom-5 right-4 z-[90] grid size-14 place-items-center rounded-full bg-primary text-white shadow-xl transition hover:scale-105 hover:bg-[#14532D] sm:right-6">
        {open ? <X className="size-6" /> : <Bot className="size-7" />}
      </button>
    </>
  );
}
