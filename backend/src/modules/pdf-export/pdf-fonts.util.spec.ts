import { describe, expect, it } from "vitest";
import { FONT_FILES, FONT_STYLES } from "./pdf-fonts.util.js";

describe("pdf-fonts.util", () => {
  describe("FONT_STYLES", () => {
    it("should have normal and bold text, both also in italic", () => {
      const fonts = Array.from(FONT_STYLES.matchAll(/font-style: (\w+);[^}]*font-weight: (\d+);/g), (match) => {
        return `${match[1]} ${match[2]}`;
      });

      expect(new Set(fonts)).toEqual(new Set(["normal 400", "italic 400", "normal 700", "italic 700"]));
    });

    it("should expect the files beside the page", () => {
      expect(FONT_STYLES).not.toContain("./files/");
    });
  });

  describe("FONT_FILES", () => {
    it("should contain every woff2 file the styles ask for", () => {
      const names = FONT_FILES.map((it) => it.name);
      const namesInStyles = FONT_STYLES.match(/[\w-]+\.woff2(?=\))/g);

      expect(names).toEqual(namesInStyles);
      expect(FONT_FILES.every((it) => it.content.subarray(0, 4).toString() === "wOF2")).toBe(true);
    });
  });
});
