import { describe, expect, it } from "vitest";
import { PDF_EXPORTS_FOLDER } from "../../app.constants.js";
import { getPdfExportFilePath } from "./pdf-export.util.js";

describe("pdf-export.util", () => {
  describe("getPdfExportFilePath()", () => {
    it("should point to a pdf in the exports folder", () => {
      expect(getPdfExportFilePath("12-ab")).toBe(`${PDF_EXPORTS_FOLDER}/12-ab.pdf`);
    });
  });
});
