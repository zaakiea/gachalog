"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { Account } from "@/lib/wish/types";

type AccountContextValue = {
  accounts: Account[];
  selectedUid: string | null;
  setSelectedUid: (uid: string) => Promise<void>;
  loading: boolean;
};

const AccountContext = createContext<AccountContextValue | null>(null);

function AccountProvider({ children }: { children: ReactNode }) {
  const data = useLiveQuery(
    async () => {
      if (typeof window === "undefined") {
        return { accounts: [] as Account[], selection: null as string | null };
      }

      const [accounts, selection] = await Promise.all([
        db.accounts.orderBy("createdAt").toArray(),
        db.settings.get("selectedUid"),
      ]);

      return {
        accounts,
        selection: selection?.value ?? null,
      };
    },
    [],
  );

  const accounts = useMemo(() => data?.accounts ?? [], [data]);
  const selection = data?.selection ?? null;

  const selectedUid = useMemo(() => {
    if (accounts.length === 0) {
      return null;
    }

    if (selection && accounts.some((account) => account.uid === selection)) {
      return selection;
    }

    return accounts[0]?.uid ?? null;
  }, [accounts, selection]);

  const setSelectedUid = useCallback(async (uid: string) => {
    await db.settings.put({ key: "selectedUid", value: uid });
  }, []);

  const value = useMemo(
    () => ({
      accounts,
      selectedUid,
      setSelectedUid,
      loading: data === undefined,
    }),
    [accounts, data, selectedUid, setSelectedUid],
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
}

function useAccounts() {
  const context = useContext(AccountContext);

  if (!context) {
    throw new Error("useAccounts harus digunakan di dalam AccountProvider");
  }

  return context;
}

export { AccountProvider, useAccounts };
