"use client";

import { useEffect } from "react";

function StoragePersistence() {
  useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.storage?.persist !== "function"
    ) {
      return;
    }

    void navigator.storage.persist().catch(() => undefined);
  }, []);

  return null;
}

export { StoragePersistence };
