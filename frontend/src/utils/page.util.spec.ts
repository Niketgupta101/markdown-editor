import { describe, expect, it } from "vitest";
import { getNextSkip } from "./page.util";

describe("page.util", () => {
  describe("getNextSkip()", () => {
    it("should skip what is already loaded", () => {
      const firstPage = { items: ["a", "b"], total: 5 };
      const secondPage = { items: ["c", "d"], total: 5 };

      expect(getNextSkip(firstPage, [firstPage])).toBe(2);
      expect(getNextSkip(secondPage, [firstPage, secondPage])).toBe(4);
    });

    it("should stop when everything is loaded", () => {
      const onlyPage = { items: ["a", "b"], total: 2 };

      expect(getNextSkip(onlyPage, [onlyPage])).toBeUndefined();
    });

    it("should stop at an empty page, even when the total says there is more", () => {
      const firstPage = { items: ["a", "b"], total: 3 };
      const emptyPage = { items: [], total: 3 };

      expect(getNextSkip(emptyPage, [firstPage, emptyPage])).toBeUndefined();
    });
  });
});
