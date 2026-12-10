"use client";

import { openChat } from "./ChatWidget";

export function AskMargotButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openChat} className={className}>
      Ask Margot
    </button>
  );
}
