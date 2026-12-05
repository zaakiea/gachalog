"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AppMenuDialog } from "@/components/dialogs/app-menu-dialog";
import { ClearDataDialog } from "@/components/dialogs/clear-data-dialog";
import { ImportDialog } from "@/components/dialogs/import-dialog";
import { ManualWishDialog } from "@/components/dialogs/manual-wish-dialog";

type WishUiContextValue = {
  openImport: () => void;
  openManual: () => void;
  openMenu: () => void;
  openClear: () => void;
};

const WishUiContext = createContext<WishUiContextValue | null>(null);

function WishUiProvider({ children }: { children: ReactNode }) {
  const [importOpen, setImportOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualSession, setManualSession] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const openImport = useCallback(() => setImportOpen(true), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const openImportFromMenu = useCallback(() => {
    setMenuOpen(false);
    setImportOpen(true);
  }, []);
  const openManual = useCallback(() => {
    setMenuOpen(false);
    setManualSession((current) => current + 1);
    setManualOpen(true);
  }, []);
  const openClear = useCallback(() => {
    setMenuOpen(false);
    setClearOpen(true);
  }, []);

  const value = useMemo(
    () => ({ openImport, openManual, openMenu, openClear }),
    [openClear, openImport, openManual, openMenu],
  );

  return (
    <WishUiContext.Provider value={value}>
      {children}
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <ManualWishDialog
        key={manualSession}
        open={manualOpen}
        onOpenChange={setManualOpen}
      />
      <AppMenuDialog
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onOpenImport={openImportFromMenu}
        onOpenManual={openManual}
        onOpenClear={openClear}
      />
      <ClearDataDialog open={clearOpen} onOpenChange={setClearOpen} />
    </WishUiContext.Provider>
  );
}

function useWishUi() {
  const context = useContext(WishUiContext);

  if (!context) {
    throw new Error("useWishUi harus digunakan di dalam WishUiProvider");
  }

  return context;
}

export { useWishUi, WishUiProvider };
