export function getStorageErrorMessage(error: unknown): string | null {
  if (
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" ||
      error.name === "NS_ERROR_DOM_QUOTA_REACHED")
  ) {
    return "Penyimpanan browser penuh. Export backup, hapus data lama, lalu coba lagi.";
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (
      message.includes("quota") ||
      message.includes("storage is full") ||
      message.includes("penyimpanan penuh")
    ) {
      return "Penyimpanan browser penuh. Export backup, hapus data lama, lalu coba lagi.";
    }

    if (
      message.includes("databaseclosed") ||
      message.includes("invalidstate") ||
      message.includes("indexeddb")
    ) {
      return "Database lokal tidak dapat diakses. Tutup tab lain yang memakai aplikasi ini, lalu muat ulang halaman.";
    }
  }

  return null;
}
