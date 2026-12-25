import { describe, expect, it } from "vitest";
import { getFirstHeadingOfMarkdown, getFirstImageUrlOfMarkdown, getFirstParagraphOfMarkdown } from "./markdown.util.js";

describe("markdown.util", () => {
  describe("getFirstHeadingOfMarkdown()", () => {
    it("should return the first heading of any level", () => {
      expect(getFirstHeadingOfMarkdown("Some text\n\n## Setup\n\n# Later")).toBe("Setup");
    });

    it("should remove bold and code marks", () => {
      expect(getFirstHeadingOfMarkdown("# **Webhook** `v2` & retries")).toBe("Webhook v2 & retries");
    });

    it("should skip comments inside code blocks", () => {
      expect(getFirstHeadingOfMarkdown("```bash\n# install\n```\n\n# Guide")).toBe("Guide");
    });

    it("should return nothing without a heading", () => {
      expect(getFirstHeadingOfMarkdown("Only text, #not a heading")).toBeUndefined();
    });
  });

  describe("getFirstParagraphOfMarkdown()", () => {
    it("should return the first plain paragraph without formatting", () => {
      const markdown =
        "# Guide\n\n**Owner:** Core team\n\n> note\n\nOpen the **settings** and [sign in](https://a.b).\n\nMore";

      expect(getFirstParagraphOfMarkdown(markdown)).toBe("Open the settings and sign in.");
    });

    it("should return nothing without a paragraph", () => {
      expect(getFirstParagraphOfMarkdown("# Only a heading")).toBeNull();
    });
  });

  describe("getFirstImageUrlOfMarkdown()", () => {
    it("should skip images from other websites", () => {
      const markdown = "![](https://a.b/c.png)\n\n![Login](/api/image-edits/12-ab/image)";

      expect(getFirstImageUrlOfMarkdown(markdown)).toBe("/api/image-edits/12-ab/image");
    });
  });
});
