import { describe, expect, it } from "vitest";
import { getStorageErrorMessage } from "@/lib/wish/errors";

describe("getStorageErrorMessage", () => {
  it("mendeteksi DOMException quota", () => {
    const message = getStorageErrorMessage(
      new DOMException("Storage full", "QuotaExceededError"),
    );

    expect(message).toContain("Penyimpanan browser penuh");
  });

  it("mendeteksi pesan quota generik", () => {
    expect(
      getStorageErrorMessage(new Error("QuotaExceededError")),
    ).not.toBeNull();
  });

  it("mengembalikan null untuk error biasa", () => {
    expect(getStorageErrorMessage(new Error("Network error"))).toBeNull();
  });
});
