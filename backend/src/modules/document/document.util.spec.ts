import { describe, expect, it } from "vitest";
import { getShownTitle } from "./document.util.js";

describe("document.util", () => {
  describe("getShownTitle()", () => {
    it("should prefer the user's own title", () => {
      expect(getShownTitle({ title: "My guide", markdown: "# Heading" })).toBe("My guide");
    });

    it("should show the first heading without an own title", () => {
      expect(getShownTitle({ title: null, markdown: "Text\n\n# Heading" })).toBe("Heading");
    });

    it("should show a document without title and heading as untitled", () => {
      expect(getShownTitle({ title: null, markdown: "" })).toBe("Untitled");
    });
  });
});
