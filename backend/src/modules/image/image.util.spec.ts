import { describe, expect, it } from "vitest";
import { IMAGES_FOLDER } from "../../app.constants.js";
import { getImageFilePath } from "./image.util.js";

describe("image.util", () => {
  describe("getImageFilePath()", () => {
    it("should point into the images folder", () => {
      expect(getImageFilePath("12-ab")).toBe(`${IMAGES_FOLDER}/12-ab`);
    });
  });
});
