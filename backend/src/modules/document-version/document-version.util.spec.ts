import { describe, expect, it } from "vitest";
import { isVersionDue } from "./document-version.util.js";

describe("document-version.util", () => {
  describe("isVersionDue()", () => {
    it("should be due after a break of more than 2 minutes", () => {
      const now = new Date("2026-12-24T12:00:00Z");
      const document = {
        markdown: "# Guide",
        createdAt: new Date("2026-12-24T11:00:00Z"),
        lastModifiedAt: new Date("2026-12-24T11:57:00Z"),
      };
      const documentVersionLast = { createdAt: new Date("2026-12-24T11:56:00Z") };

      expect(isVersionDue({ document, documentVersionLast, now })).toBe(true);
    });

    it("should be due every 5 minutes while typing", () => {
      const now = new Date("2026-12-24T12:00:00Z");
      const document = {
        markdown: "# Guide",
        createdAt: new Date("2026-12-24T11:00:00Z"),
        lastModifiedAt: new Date("2026-12-24T11:59:00Z"),
      };
      const documentVersionOld = { createdAt: new Date("2026-12-24T11:54:00Z") };
      const documentVersionRecent = { createdAt: new Date("2026-12-24T11:56:00Z") };

      expect(isVersionDue({ document, documentVersionLast: documentVersionOld, now })).toBe(true);
      expect(isVersionDue({ document, documentVersionLast: documentVersionRecent, now })).toBe(false);
    });

    it("should count from the creation when there is no version yet", () => {
      const now = new Date("2026-12-24T12:00:00Z");
      const documentOld = {
        markdown: "# Guide",
        createdAt: new Date("2026-12-24T11:00:00Z"),
        lastModifiedAt: new Date("2026-12-24T11:59:00Z"),
      };
      const documentNew = {
        markdown: "# Guide",
        createdAt: new Date("2026-12-24T11:59:00Z"),
        lastModifiedAt: new Date("2026-12-24T11:59:00Z"),
      };

      expect(isVersionDue({ document: documentOld, documentVersionLast: null, now })).toBe(true);
      expect(isVersionDue({ document: documentNew, documentVersionLast: null, now })).toBe(false);
    });

    it("should never be due for an empty document", () => {
      const now = new Date("2026-12-24T12:00:00Z");
      const document = {
        markdown: "",
        createdAt: new Date("2026-12-24T11:00:00Z"),
        lastModifiedAt: new Date("2026-12-24T11:30:00Z"),
      };

      expect(isVersionDue({ document, documentVersionLast: null, now })).toBe(false);
    });
  });
});
