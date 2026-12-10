"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Current year, read in the browser so the footer stays prerenderable. */
export function Year() {
  return <>{useSyncExternalStore(noop, () => new Date().getFullYear(), () => 2026)}</>;
}
