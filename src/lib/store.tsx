"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type BagItem = { id: string; name: string; price: number; qty: number };

type Store = {
  bag: BagItem[];
  bagCount: number;
  addToBag: (items: { id: string; name: string; price: number }[]) => void;
  wish: Set<string>;
  toggleWish: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

/** Tiny in-memory bag + wishlist, shared by every section. No backend. */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [wish, setWish] = useState<Set<string>>(new Set());

  const addToBag = useCallback((items: { id: string; name: string; price: number }[]) => {
    setBag((prev) => {
      const next = [...prev];
      for (const it of items) {
        const i = next.findIndex((b) => b.id === it.id);
        if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + 1 };
        else next.push({ ...it, qty: 1 });
      }
      return next;
    });
  }, []);

  const toggleWish = useCallback((id: string) => {
    setWish((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }, []);

  const value = useMemo(
    () => ({ bag, bagCount: bag.reduce((a, b) => a + b.qty, 0), addToBag, wish, toggleWish }),
    [bag, addToBag, wish, toggleWish]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
}
