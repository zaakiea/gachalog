"use client";

import type { ReactNode } from "react";
import { AccountProvider } from "@/components/providers/account-provider";
import { StoragePersistence } from "@/components/providers/storage-persistence";
import { WishUiProvider } from "@/components/providers/wish-ui-provider";
import { ToastProvider } from "@/components/ui/toast";

function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AccountProvider>
        <StoragePersistence />
        <WishUiProvider>{children}</WishUiProvider>
      </AccountProvider>
    </ToastProvider>
  );
}

export { Providers };
