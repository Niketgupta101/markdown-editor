import { describe, expect, it } from "vitest";
import { getAnnotationsSvg } from "./annotation-svg.util.js";

describe("annotation-svg.util", () => {
  // the frontend has the same tests with the same numbers, so the pdf looks like the editor
  describe("getAnnotationsSvg()", () => {
    it("should draw lines that grow with the image, but are never too thin to see", () => {
      const rectangle = { id: "r", type: "rectangle", color: "#d92d20", x: 10, y: 20, width: 30, height: 40 } as const;

      expect(getAnnotationsSvg([rectangle], { width: 3000, height: 100 })).toContain('stroke-width="10"');
      expect(getAnnotationsSvg([rectangle], { width: 300, height: 100 })).toContain('stroke-width="2"');
    });

    it("should draw a rectangle and a circle at the same place", () => {
      const box = { id: "b", color: "#d92d20", x: 10, y: 20, width: 30, height: 40 };
      const svg = getAnnotationsSvg(
        [
          { ...box, type: "rectangle" },
          { ...box, type: "ellipse" },
        ],
        { width: 300, height: 100 },
      );

      expect(svg).toContain('<rect x="10" y="20" width="30" height="40"');
      expect(svg).toContain('<ellipse cx="25" cy="40" rx="15" ry="20"');
    });

    it("should draw an arrow as a line with a head at its end", () => {
      const arrow = { id: "a", type: "arrow", color: "#d92d20", startX: 0, startY: 50, endX: 300, endY: 50 } as const;
      const path = getAnnotationsSvg([arrow], { width: 300, height: 100 }).match(/ d="([^"]+)"/)?.[1];
      const numbers = path?.match(/[\d.]+/g)?.map((it) => Math.round(Number(it)));

      expect(numbers).toEqual([0, 50, 300, 50, 291, 45, 300, 50, 291, 55]);
    });

    it("should start a text at its top and show special characters as text", () => {
      const text = { id: "t", type: "text", color: "#d92d20", x: 10, y: 20, fontSize: 40, text: "<b> & co" } as const;
      const svg = getAnnotationsSvg([text], { width: 300, height: 100 });

      expect(svg).toContain('<text x="10" y="60"');
      expect(svg).toContain(">&lt;b&gt; &amp; co</text>");
    });

    it("should leave out blurs, which are not drawn as shapes", () => {
      const blur = { id: "b", type: "blur", x: 0, y: 0, width: 10, height: 10 } as const;

      expect(getAnnotationsSvg([blur], { width: 300, height: 100 })).toMatch(/^<svg [^>]*><\/svg>$/);
    });
  });
});
