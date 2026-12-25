import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatTimeAgo } from "./time-ago.util";

describe("time-ago.util", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime("2026-12-25T12:00:00Z");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("formatTimeAgo()", () => {
    it.each([
      ["2026-12-25T11:59:01Z", "just now"],
      ["2026-12-25T11:59:00Z", "1 minute ago"],
      ["2026-12-25T11:00:01Z", "59 minutes ago"],
      ["2026-12-25T10:00:00Z", "2 hours ago"],
      ["2026-12-24T12:00:00Z", "yesterday"],
      ["2026-12-10T12:00:00Z", "2 weeks ago"],
      ["2026-09-20T12:00:00Z", "3 months ago"],
      ["2024-12-01T12:00:00Z", "2 years ago"],
    ])("should show %s as %s", (dateTime, expected) => {
      expect(formatTimeAgo(dateTime)).toBe(expected);
    });

    it("should show a time slightly in the future as just now", () => {
      expect(formatTimeAgo("2026-12-25T12:00:05Z")).toBe("just now");
    });
  });
});
