import { describe, expect, it } from "vitest";
import { Annotation, ArrowAnnotation, BoxAnnotation, TextAnnotation } from "src/types/annotation.type";
import {
  clamp,
  findAnnotationAt,
  getArrowPath,
  getBlurRadius,
  getBounds,
  getMaxWidthPercent,
  getStrokeWidth,
  getStyle,
  moveAnnotation,
  resizeAnnotation,
  resizeBox,
} from "./annotation.util";

const image = { id: "image", mimeType: "image/png", width: 1000, height: 500, createdAt: "" };
const rectangle: BoxAnnotation = {
  id: "r",
  type: "rectangle",
  color: "#d92d20",
  x: 100,
  y: 100,
  width: 200,
  height: 100,
};
const arrow: ArrowAnnotation = { id: "a", type: "arrow", color: "#d92d20", startX: 0, startY: 0, endX: 100, endY: 100 };

describe("annotation.util", () => {
  describe("moveAnnotation()", () => {
    it("should move an annotation, but never out of the image", () => {
      expect(moveAnnotation(rectangle, { x: 50, y: -20 }, image)).toMatchObject({ x: 150, y: 80 });
      expect(moveAnnotation(rectangle, { x: 9999, y: 9999 }, image)).toMatchObject({ x: 800, y: 400 });
      expect(moveAnnotation(arrow, { x: -50, y: 10 }, image)).toMatchObject({
        startX: 0,
        startY: 10,
        endX: 100,
        endY: 110,
      });
    });
  });

  describe("resizeBox()", () => {
    it("should resize from the dragged side and keep the opposite one", () => {
      const resize = (handle: "top-left" | "right", x: number, y: number) =>
        resizeBox({ shape: rectangle, handle, point: { x, y }, isConstrained: false });

      expect(resize("top-left", 50, 60)).toEqual({ x: 50, y: 60, width: 250, height: 140 });
      expect(resize("right", 400, 0)).toEqual({ x: 100, y: 100, width: 300, height: 100 });
      // dragged past the opposite corner
      expect(resize("top-left", 350, 250)).toEqual({ x: 300, y: 200, width: 50, height: 50 });
    });
  });

  describe("resizeAnnotation()", () => {
    it("should give squares and straight arrows while shift is held", () => {
      const square = {
        shape: rectangle,
        handle: "bottom-right",
        point: { x: 150, y: 220 },
        isConstrained: true,
      } as const;
      expect(resizeBox(square)).toEqual({ x: 100, y: 100, width: 120, height: 120 });

      const straight = resizeAnnotation({ shape: arrow, handle: "end", point: { x: 100, y: 5 }, isConstrained: true });
      expect((straight as ArrowAnnotation).endY).toBeCloseTo(0);
    });
  });

  describe("findAnnotationAt()", () => {
    it("should find the smallest shape under the click", () => {
      const inside: Annotation = { ...rectangle, id: "inside", x: 150, y: 120, width: 40, height: 40 };

      expect(findAnnotationAt([inside, rectangle], { x: 160, y: 130 }, 5)?.id).toBe("inside");
      expect(findAnnotationAt([inside, rectangle], { x: 280, y: 180 }, 5)?.id).toBe("r");
      expect(findAnnotationAt([arrow], { x: 90, y: 10 }, 5)).toBeUndefined();
      expect(findAnnotationAt([arrow], { x: 50, y: 52 }, 5)?.id).toBe("a");
    });
  });

  describe("getMaxWidthPercent()", () => {
    it("should never show a crop taller than the whole image", () => {
      expect(getMaxWidthPercent({ image, crop: null })).toBe(100);
      expect(getMaxWidthPercent({ image, crop: { x: 0, y: 0, width: 1000, height: 200 } })).toBe(100);
      // a quarter of the width at full height
      expect(getMaxWidthPercent({ image, crop: { x: 0, y: 0, width: 250, height: 500 } })).toBe(25);
    });
  });

  describe("getBounds()", () => {
    it("should give the box around an arrow in any direction", () => {
      const arrowToTopLeft = { ...arrow, startX: 90, startY: 80, endX: 10, endY: 20 };

      expect(getBounds(arrowToTopLeft)).toEqual({ x: 10, y: 20, width: 80, height: 60 });
    });

    it("should give a longer text a wider box", () => {
      const text: TextAnnotation = {
        id: "t",
        type: "text",
        color: "#d92d20",
        x: 10,
        y: 20,
        fontSize: 40,
        text: "Click",
      };
      const bounds = getBounds(text);

      expect(bounds).toMatchObject({ x: 10, y: 20, height: 50 });
      expect(getBounds({ ...text, text: "Click here" }).width).toBeGreaterThan(bounds.width);
    });
  });

  // the backend has the same tests with the same numbers, so the pdf looks like the editor

  describe("getStrokeWidth()", () => {
    it("should grow with the image, but never be too thin to see", () => {
      expect(getStrokeWidth({ ...image, width: 3000 })).toBe(10);
      expect(getStrokeWidth({ ...image, width: 300 })).toBe(2);
    });
  });

  describe("getBlurRadius()", () => {
    it("should grow with the image, but always hide small text", () => {
      expect(getBlurRadius({ ...image, width: 3000 })).toBe(30);
      expect(getBlurRadius({ ...image, width: 300 })).toBe(8);
    });
  });

  describe("getArrowPath()", () => {
    it("should draw a line with a head at its end", () => {
      const path = getArrowPath({ ...arrow, startX: 0, startY: 50, endX: 300, endY: 50 }, 2);
      const numbers = path.match(/[\d.]+/g)?.map((it) => Math.round(Number(it)));

      expect(numbers).toEqual([0, 50, 300, 50, 291, 45, 300, 50, 291, 55]);
    });
  });

  describe("getStyle()", () => {
    it("should place an element inside a cropped image", () => {
      const area = { x: 100, y: 50, width: 400, height: 200 };

      expect(getStyle({ x: 200, y: 100, width: 100, height: 50 }, area)).toEqual({
        left: "25%",
        top: "25%",
        width: "25%",
        height: "25%",
      });
    });

    it("should leave out the size of a single point", () => {
      const style = getStyle({ x: 0, y: 0 }, { x: 0, y: 0, width: 10, height: 10 });

      expect(style).toEqual({ left: "0%", top: "0%", width: undefined, height: undefined });
    });
  });

  describe("clamp()", () => {
    it("should keep a value between two others", () => {
      expect([-5, 5, 15].map((it) => clamp(it, 0, 10))).toEqual([0, 5, 10]);
    });
  });
});
