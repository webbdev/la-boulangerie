"use client";

import { useState, type ReactNode } from "react";
import { countWord } from "@/lib/dashboard/format";
import type { MargotInbox as Inbox } from "@/lib/dashboard/types";
import { MargotInbox } from "./MargotInbox";
import { PageHero } from "./PageHero";

/** Margot page frame. It holds the chats, so the "still waiting" count at the top drops as soon
 *  as staff send a reply. In the demo, sending changes this page only. */
export function MargotView({ inbox, children }: { inbox: Inbox; children: ReactNode }) {
  const [chats, setChats] = useState(inbox.chats);
  const passed = inbox.topics.reduce((n, t) => n + t.passed, 0);
  const answered = inbox.topics.reduce((n, t) => n + t.answered, 0);
  const waiting = chats.filter((c) => c.status === "waiting").length;

  function reply(id: string, text: string) {
    setChats((all) =>
      all.map((c) =>
        c.id === id
          ? { ...c, status: "answered", messages: [...c.messages, { from: "staff", text }], note: "Answered by you. In this demo, sending only marks the chat as answered." }
          : c,
      ),
    );
  }

  return (
    <>
      <PageHero
        title={"Margot\u2019s chats"}
        summary={
          <p>
            {inbox.weekTotal} customers asked something on the site this week. Margot answered {answered} herself and passed {passed} to you.{" "}
            {countWord(waiting)} {waiting === 1 ? "is" : "are"} still waiting.
          </p>
        }
      />
      <div className="band">
        <div className="wrap">
          <MargotInbox chats={chats} onReply={reply} />
        </div>
        {children}
      </div>
    </>
  );
}
