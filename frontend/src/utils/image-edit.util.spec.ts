import { describe, expect, it } from "vitest";
import { getImageEditId, getImageEditUrl } from "./image-edit.util";

describe("image-edit.util", () => {
  describe("getImageEditUrl()", () => {
    it("should return the address that is saved in documents", () => {
      expect(getImageEditUrl("12-ab")).toBe("/api/image-edits/12-ab/image");
    });
  });

  describe("getImageEditId()", () => {
    it("should find the id in an address of ours", () => {
      expect(getImageEditId(getImageEditUrl("12-ab"))).toBe("12-ab");
    });

    it("should find nothing in an image from another website", () => {
      expect(getImageEditId("https://example.com/image.png")).toBeUndefined();
    });
  });
});
