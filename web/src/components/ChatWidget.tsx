"use client";

import { useEffect, useRef, useState } from "react";
import { API_URL, type ChatMessage } from "@/lib/api";

const OPEN_EVENT = "open-chat";
/** Opens the chat from anywhere (header drawer, buttons). */
export const openChat = () => window.dispatchEvent(new Event(OPEN_EVENT));

const SUGGESTIONS = ["What's vegan today?", "Are you open on Sunday?", "What goes well with a flat white?", "Can I pre-order a cake?"];

/** Margot: floating chat that streams replies from FastAPI POST /chat. */
export function ChatWidget({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: `Bonjour! I'm Margot from ${name}. Ask me about today's bakes, coffee, allergens, opening hours or pre-orders.` },
  ]);
  const log = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages]);

  async function ask(text: string) {
    if (busy || !text.trim()) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: text.trim() }];
    setMessages([...history, { role: "assistant", content: "…" }]);
    setInput("");
    setBusy(true);
    const setReply = (content: string) =>
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content }]);
    try {
      // Skip the greeting; send the last 12 turns.
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(1).slice(-12) }),
      });
      if (res.status === 429) return setReply("I'm a little busy, give me a moment and ask again.");
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setReply(reply);
      }
      if (!reply) setReply("Sorry, I didn't catch that. Could you ask again?");
    } catch {
      setReply("I can't reach the kitchen right now. Please try again, or call the shop.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={fab}
        type="button"
        aria-expanded={open}
        aria-controls="chat"
        onClick={() => setOpen((o) => !o)}
        className={`fixed right-4 bottom-4 z-40 flex h-15 max-sm:bottom-6 items-center gap-2.5 rounded-full bg-terra-dark pr-[22px] pl-[18px] font-display text-[17px] text-on shadow-[0_10px_28px_rgb(60_25_15/0.35)] ${open ? "max-sm:hidden" : ""}`}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
        Ask Margot
      </button>

      <section
        id="chat"
        aria-label="Chat assistant"
        hidden={!open}
        className="fixed right-4 bottom-22 z-40 flex h-[min(560px,calc(100dvh-120px))] max-sm:bottom-8 max-sm:h-[min(560px,calc(100dvh-156px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-[20px] border border-terra-dark bg-cream shadow-[0_28px_70px_rgb(40_15_8/0.45),0_6px_18px_rgb(40_15_8/0.25)] [&[hidden]]:hidden"
      >
        <div className="flex items-center gap-3 bg-terra-dark px-4 py-3.5 text-on shadow-[0_2px_8px_rgb(40_15_8/0.2)]">
          <div>
            <b className="block font-display text-[21px] font-normal">Margot</b>
            <small className="text-[13px] opacity-85">{name} assistant</small>
          </div>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => {
              setOpen(false);
              // On phones the button is hidden while the chat is open; focus it once it's back.
              requestAnimationFrame(() => fab.current?.focus());
            }}
            className="ml-auto size-11 text-[26px]"
          >
            ×
          </button>
        </div>

        <div ref={log} aria-live="polite" className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-[18px] px-3.5 py-2.5 text-[15px] leading-normal whitespace-pre-wrap ${
                m.role === "user" ? "self-end rounded-br-sm bg-terra text-on" : "rounded-bl-sm bg-[#f1e7e1]"
              }`}
            >
              {m.content}
            </div>
          ))}
        </div>

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-1.5 px-4 pb-2.5">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => ask(s)} className="min-h-9 rounded-full border border-terra-dark px-3.5 text-sm">
                {s}
              </button>
            ))}
          </div>
        )}
        <p className="m-0 px-4 pb-2 text-[13px] opacity-75">AI replies may be imperfect; check allergens with staff.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2 border-t border-terra-dark p-3"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask about the menu, hours, allergens…"
            aria-label="Your message"
            autoComplete="off"
            className="min-h-12 flex-1 rounded-full border border-terra-dark bg-transparent px-4 text-base"
          />
          <button type="submit" aria-label="Send" disabled={busy} className="size-12 rounded-full bg-terra text-xl text-on disabled:opacity-60">
            ➤
          </button>
        </form>
      </section>
    </>
  );
}
