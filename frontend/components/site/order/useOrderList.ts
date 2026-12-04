"use client";
import { useSyncExternalStore } from "react";
import type { OrderLine } from "@/backend/lib/po";

// The visitor's order list lives only in this browser; nothing is stored on the server until they send it on WhatsApp.
export type ListItem = OrderLine & { key: string; slug: string; image?: string };
type State = { items: ListItem[]; open: boolean };

const STORAGE_KEY = "indra-cake-order-v1";
const EMPTY: State = { items: [], open: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(saved)) state = { ...state, items: saved };
  } catch { /* private mode or bad data: start empty */ }
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.items) try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.items)); } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  listener();
  return () => listeners.delete(listener);
}

export const orderList = {
  add(item: Omit<ListItem, "key">) {
    const key = `${item.slug}|${JSON.stringify(item.selections)}|${item.note?.trim() ?? ""}`;
    const existing = state.items.find((i) => i.key === key);
    const items = existing
      ? state.items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i))
      : [...state.items, { ...item, key }];
    set({ items, open: true });
  },
  setQuantity(key: string, quantity: number) {
    set({ items: state.items.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, quantity) } : i)) });
  },
  remove(key: string) {
    set({ items: state.items.filter((i) => i.key !== key) });
  },
  clear() {
    set({ items: [] });
  },
  setOpen(open: boolean) {
    set({ open });
  },
};

export function useOrderList(): State {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}
