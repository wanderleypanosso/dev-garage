import { describe, expect, it } from "vitest";

import { formatDate } from "@/lib/format";

describe("formatDate", () => {
  it("formats an ISO date to the pt-BR short style", () => {
    // 2024-01-05 -> "05 de jan. de 2024" (pt-BR day/short-month/year)
    expect(formatDate("2024-01-05T12:00:00.000Z")).toBe("05 de jan. de 2024");
  });

  it("formats a date with a two-digit day and a different month", () => {
    expect(formatDate("2025-12-25T00:00:00.000Z")).toBe("25 de dez. de 2025");
  });
});
