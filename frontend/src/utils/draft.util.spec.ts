import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readDraft, removeDraft, storeDraft } from "./draft.util";

describe("draft.util", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("readDraft()", () => {
    it("should return the stored draft of that document only", () => {
      const draft = { markdown: "# Guide", revision: 3, imageEdits: [] };
      storeDraft("1", draft);

      expect(readDraft("1")).toEqual(draft);
      expect(readDraft("2")).toBeNull();
    });

    it("should return nothing when the stored draft is damaged", () => {
      storeDraft("1", { markdown: "# Guide", revision: 3, imageEdits: [] });
      localStorage.setItem(localStorage.key(0)!, "{ damaged");

      expect(readDraft("1")).toBeNull();
    });
  });

  describe("storeDraft()", () => {
    it("should replace the earlier draft", () => {
      storeDraft("1", { markdown: "first", revision: 1, imageEdits: [] });
      storeDraft("1", { markdown: "second", revision: 2, imageEdits: [] });

      expect(readDraft("1")).toMatchObject({ markdown: "second", revision: 2 });
    });

    it("should not stop the editor when the browser storage is full", () => {
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new DOMException("Full", "QuotaExceededError");
      });

      expect(() => storeDraft("1", { markdown: "text", revision: 1, imageEdits: [] })).not.toThrow();
    });
  });

  describe("removeDraft()", () => {
    it("should remove the draft of that document only", () => {
      storeDraft("1", { markdown: "first", revision: 1, imageEdits: [] });
      storeDraft("2", { markdown: "second", revision: 1, imageEdits: [] });
      removeDraft("1");

      expect(readDraft("1")).toBeNull();
      expect(readDraft("2")).not.toBeNull();
    });
  });
});
