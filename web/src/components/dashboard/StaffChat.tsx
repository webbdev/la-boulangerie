"use client";

import { useEffect, useRef, useState } from "react";
import type { SavedAnswer } from "@/lib/dashboard/types";

type Message = { from: "margot" | "staff"; text: string };

const normalise = (s: string) => s.trim().toLowerCase().replace(/[?!.]+$/, "");

/** Staff "Ask Margot" panel. The demo answers the suggested questions from saved answers,
 *  so it costs nothing to run; the API step connects it to Margot with read-only tools. */
export function StaffChat({ start, saved }: { start: Message[]; saved: SavedAnswer[] }) {
  const [messages, setMessages] = useState<Message[]>(start);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages]);

  function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { from: "staff", text: question }, { from: "margot", text: "…" }]);
    const match = saved.find((s) => normalise(s.question) === normalise(question));
    const answer =
      match?.answer ??
      "In this demo I can answer the suggested questions only. Once I'm connected, I'll look this up in today's sales, shelf and orders.";
    setTimeout(() => {
      setMessages((m) => [...m.slice(0, -1), { from: "margot", text: answer }]);
      setBusy(false);
    }, 450);
  }

  return (
    <section aria-label="Ask Margot" className="flex h-full max-h-[760px] min-h-[560px] flex-col overflow-hidden rounded-[20px] border border-[#dcc6bc]">
      <div className="bg-terra-dark px-6 py-4 text-on">
        <h2 className="text-[24px]">Ask Margot</h2>
        <p className="text-[14px]">Answers from today&rsquo;s sales, shelf and orders</p>
      </div>
      <div ref={log} aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <p
            key={i}
            className={`max-w-[88%] rounded-[18px] px-4 py-2.5 text-[15px] leading-normal ${
              m.from === "staff" ? "self-end rounded-br-[4px] bg-terra text-on" : "self-start rounded-bl-[4px] bg-[#f1e7e1]"
            }`}
          >
            <span className="sr-only">{m.from === "staff" ? "You: " : "Margot: "}</span>
            {m.text}
          </p>
        ))}
      </div>
      <div className="flex flex-col items-start gap-2 px-5 pb-4">
        {saved.map((s) => (
          <button
            key={s.question}
            type="button"
            disabled={busy}
            onClick={() => ask(s.question)}
            className="min-h-11 rounded-full border border-terra-dark px-4 text-left text-[15px] hover:bg-[#f1e7e1] disabled:opacity-60"
          >
            {s.question}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2 border-t border-[#dcc6bc] p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Ask about sales, stock, orders"
          aria-label="Your question for Margot"
          autoComplete="off"
          className="min-h-12 min-w-0 flex-1 rounded-full border border-terra-dark bg-transparent px-4 text-base"
        />
        <button type="submit" aria-label="Send" disabled={busy} className="size-12 shrink-0 rounded-full bg-terra text-xl text-on disabled:opacity-60">
          ➤
        </button>
      </form>
    </section>
  );
}
