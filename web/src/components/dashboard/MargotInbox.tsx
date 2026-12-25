"use client";

import { useEffect, useRef, useState } from "react";
import type { CustomerChat } from "@/lib/dashboard/types";

type Filter = "all" | "waiting" | "answered";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "waiting", label: "Waiting" },
  { id: "answered", label: "Answered" },
];

/** [brackets] mark facts only staff can add; a reply can't be sent while any remain. */
const brackets = (text: string) => text.match(/\[[^\]]*\]/g) ?? [];
/** Any [ or ] blocks sending, so a half-deleted "[traces" can't reach a customer. */
const hasBracket = (text: string) => /[[\]]/.test(text);

function hint(draft: string): string {
  if (!draft.trim()) return "Write a reply before you send";
  if (!hasBracket(draft)) return "Ready to send.";
  const n = brackets(draft).length;
  if (n === 0 || hasBracket(draft.replace(/\[[^\]]*\]/g, ""))) return "Remove every [ and ] before you send";
  return `Fill in ${n === 1 ? "the bracket" : n === 2 ? "both brackets" : `all ${n} brackets`} before you send`;
}

const EMPTY: Record<Filter, string> = {
  all: "No customer chats yet today.",
  waiting: "Nothing is waiting for you. Margot will pass chats here when she needs a person.",
  answered: "No answered chats yet today.",
};

/** Customer chats: Margot's answers, and the ones she passed to staff with a draft reply to finish. */
export function MargotInbox({ chats, onReply }: { chats: CustomerChat[]; onReply: (id: string, text: string) => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState(chats[0]?.id);
  const [drafts, setDrafts] = useState(() => Object.fromEntries(chats.map((c) => [c.id, c.draft ?? ""])));
  const [announce, setAnnounce] = useState("");
  const [lastSentId, setLastSentId] = useState<string>();
  const note = useRef<HTMLParagraphElement>(null);

  // The reply form disappears once sent; move keyboard focus to the note that replaces it.
  useEffect(() => {
    if (lastSentId) note.current?.focus();
  }, [lastSentId]);

  const shown = chats.filter((c) => filter === "all" || c.status === filter);
  const selected = chats.find((c) => c.id === selectedId);
  const draft = selected ? (drafts[selected.id] ?? "") : "";
  const canSend = draft.trim() !== "" && !hasBracket(draft);

  function send(chat: CustomerChat) {
    const text = draft.trim();
    if (!canSend) return;
    onReply(chat.id, text);
    setLastSentId(chat.id);
    setAnnounce("Reply sent.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-14">
      <div className="min-w-0">
        <div role="group" aria-label="Show chats" className="mb-5 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 rounded-full border border-terra-dark px-5 text-[17px] ${filter === f.id ? "bg-terra-dark text-on" : "hover:bg-[#f1e7e1]"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="border-y border-[#dcc6bc] py-6">{EMPTY[filter]}</p>
        ) : (
          <ul className="border-t border-[#dcc6bc]" aria-label="Chats">
            {shown.map((c) => (
              <li key={c.id} className="border-b border-[#dcc6bc]">
                <button
                  type="button"
                  aria-current={c.id === selectedId ? "true" : undefined}
                  onClick={() => setSelectedId(c.id)}
                  className={`block w-full px-3.5 py-3.5 text-left ${c.id === selectedId ? "bg-[#f1e7e1]" : "hover:bg-[#f1e7e1]/60"}`}
                >
                  <span className="flex justify-between gap-4 text-[14px]">
                    <span>{c.startedAt}</span>
                    {c.status === "waiting" ? <strong>Waiting for you</strong> : <span>Answered</span>}
                  </span>
                  <span className="mt-1 block font-display text-[18px] leading-snug">{c.question}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <section aria-labelledby="chat-heading" className="min-w-0 overflow-hidden rounded-[20px] border border-[#dcc6bc]">
          <div className="bg-terra-dark px-6 py-5 text-on sm:px-7">
            <h2 id="chat-heading" className="text-[22px] tracking-normal">
              {selected.question}
            </h2>
            <p className="mt-1 text-[14px]">Website chat, today at {selected.startedAt}</p>
          </div>
          <div className="flex flex-col gap-4 px-6 py-6 sm:px-7">
            {selected.messages.map((m, i) => (
              <div key={i} className={m.from === "customer" ? "self-start" : "self-end text-right"}>
                <p className="mb-1 text-[14px]">{m.from === "customer" ? "Customer" : m.from === "margot" ? "Margot" : "You"}</p>
                <p
                  className={`inline-block max-w-[46em] rounded-[18px] px-4 py-2.5 text-left text-[16px] leading-normal ${
                    m.from === "customer" ? "rounded-tl-[4px] bg-[#f1e7e1]" : "rounded-tr-[4px] bg-terra text-on"
                  }`}
                >
                  {m.text}
                </p>
              </div>
            ))}
            <p ref={note} tabIndex={-1} className="text-[15px]">
              {selected.note}
            </p>
          </div>
          {selected.status === "waiting" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(selected);
              }}
              className="border-t border-[#dcc6bc] px-6 py-6 sm:px-7"
            >
              <label htmlFor="draft" className="font-display text-[19px]">
                Margot&rsquo;s draft reply, yours to edit
              </label>
              <textarea
                id="draft"
                rows={5}
                value={draft}
                onChange={(e) => setDrafts((d) => ({ ...d, [selected.id]: e.target.value }))}
                aria-describedby="draft-hint"
                className="mt-3 block w-full rounded-lg border border-terra-dark bg-white/60 p-4 text-[16px] leading-normal"
              />
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="submit"
                  disabled={!canSend}
                  className="inline-flex min-h-12 items-center rounded-full bg-terra px-8 text-[17px] text-on hover:bg-terra-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Send reply
                </button>
                <p id="draft-hint" className="text-[15px]">
                  {hint(draft)}
                </p>
              </div>
            </form>
          )}
        </section>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
