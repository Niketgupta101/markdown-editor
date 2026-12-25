import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, getNextSort } from "./document-sort.util";

describe("document-sort.util", () => {
  describe("getNextSort()", () => {
    it("should start with A to Z for names, and the newest first for dates", () => {
      expect(getNextSort(DEFAULT_SORT, "title")).toEqual({ orderBy: "title", orderDirection: "asc" });
      expect(getNextSort(DEFAULT_SORT, "createdAt")).toEqual({ orderBy: "createdAt", orderDirection: "desc" });
    });

    it("should reverse a column on the second click", () => {
      expect(getNextSort(DEFAULT_SORT, "lastModifiedAt")).toEqual({ orderBy: "lastModifiedAt", orderDirection: "asc" });
      expect(getNextSort({ orderBy: "title", orderDirection: "asc" }, "title").orderDirection).toBe("desc");
    });
  });
});
