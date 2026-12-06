"use client";

import type { ChatMessage } from "./types";

/** Percakapan Diskusi AI per naskah, disimpan di browser. */
export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

const KEY = "cumlaude.chats.v1";

export function loadChats(): Record<string, ChatThread[]> {
  if (typeof window === "undefined") return {};
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function saveChats(chats: Record<string, ChatThread[]>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(chats));
  } catch {
    /* penuh: abaikan */
  }
}

export const threadTitle = (messages: ChatMessage[]) => {
  const first = messages.find((m) => m.role === "user")?.content.trim() ?? "";
  return first ? (first.length > 48 ? first.slice(0, 46).trimEnd() + "…" : first) : "Percakapan baru";
};
