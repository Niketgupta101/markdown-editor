import { describe, expect, it } from "vitest";
import { getImageFileName, renderPdfHtml } from "./pdf-html.util.js";

describe("pdf-html.util", () => {
  describe("renderPdfHtml()", () => {
    it("should turn markdown into html", () => {
      const { html } = renderPdfHtml({ title: "Guide", markdown: "# Guide\n\nSome **bold** text" });

      expect(html).toContain("<h1>Guide</h1>");
      expect(html).toContain("<p>Some <strong>bold</strong> text</p>");
    });

    it("should list each edited image once and load it from the file beside the page", () => {
      const markdown =
        "![Login](/api/image-edits/a-1/image)\n\n![](/api/image-edits/b-2/image)\n\n![](/api/image-edits/a-1/image)";
      const { html, imageEditIds } = renderPdfHtml({ title: "Guide", markdown });

      expect(imageEditIds).toEqual(["a-1", "b-2"]);
      expect(html).toContain('<img src="image-a-1" alt="Login">');
      expect(html).not.toContain("/api/image-edits");
    });

    it("should keep the address of an image from another website", () => {
      const { html, imageEditIds } = renderPdfHtml({ title: "Guide", markdown: "![](https://a.b/c.png)" });

      expect(imageEditIds).toEqual([]);
      expect(html).toContain('src="https://a.b/c.png"');
    });

    it("should show html as text, so a document cannot run code while it is printed", () => {
      const markdown = "<script>alert(1)</script>\n\ntext <img src=x onerror=alert(1)>";
      const { html } = renderPdfHtml({ title: "</title><script>", markdown });

      expect(html).not.toContain("<script>");
      expect(html).not.toContain("<img");
      expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    });

    it("should keep line breaks inside table cells", () => {
      const { html } = renderPdfHtml({ title: "Guide", markdown: "| a |\n| --- |\n| one<br>two |" });

      expect(html).toContain("<td>one<br>two</td>");
    });
  });

  describe("getImageFileName()", () => {
    it("should be different for each image edit", () => {
      expect(getImageFileName("a-1")).toBe("image-a-1");
    });
  });
});
