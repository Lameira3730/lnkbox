"use client";

import { useState } from "react";

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function useItemList<T extends { id: string }>(
  initial: T[],
  onChange?: (items: T[]) => void,
  sort?: (a: T, b: T) => number
) {
  const [items, setItems] = useState<T[]>(initial);

  function commit(updater: (prev: T[]) => T[]) {
    setItems((prev) => {
      const next = updater(prev);
      onChange?.(next);
      return next;
    });
  }

  function add(newItem: T) {
    commit((prev) => [...prev, newItem]);
  }

  function update(id: string, patch: Partial<T>) {
    commit((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );
      // Keep date-driven sections ordered (newest first) after any edit.
      return sort ? [...next].sort(sort) : next;
    });
  }

  function remove(id: string) {
    commit((prev) => prev.filter((item) => item.id !== id));
  }

  function move(id: string, direction: -1 | 1) {
    commit((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return { items, add, update, remove, move, setItems };
}
