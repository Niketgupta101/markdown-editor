import { describe, expect, it } from "vitest";
import { escapeHtml } from "./html.util.js";

describe("html.util", () => {
  describe("escapeHtml()", () => {
    it("should show tags as text", () => {
      expect(escapeHtml("<b>R&D</b>")).toBe("&lt;b&gt;R&amp;D&lt;/b&gt;");
    });
  });
});
