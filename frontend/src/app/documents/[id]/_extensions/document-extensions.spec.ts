import { Editor, JSONContent } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { documentExtensions } from "./document-extensions";

const openMarkdown = (markdown: string) => {
  return new Editor({ extensions: documentExtensions, content: markdown, contentType: "markdown" });
};

const openContent = (...content: JSONContent[]) => {
  return new Editor({ extensions: documentExtensions, content: { type: "doc", content } });
};

const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const image = { type: "image", attrs: { src: "/a.png", alt: "", title: null, width: null, height: null } };

describe("document-extensions", () => {
  describe("getMarkdown()", () => {
    it.each([
      "# Title\n\nText with **bold**, *italic*, ~~old~~, `a & b` and [a link](https://a.b/c_d?e=1&f=2)",
      "Terms & conditions, 5 < 6 > 4",
      "1. Open the settings\n\n   ![screenshot](/a.png)\n2. Save",
      "- one\n  - two\n- three",
      "- [x] done\n- [ ] open",
      "> quote\n>\n> more",
      "```js\nif (a && b < c) {}\n```",
      "text ![inline](/a.png) more",
    ])("should save %j without changing it", (markdown) => {
      expect(openMarkdown(markdown).getMarkdown().trim()).toBe(markdown);
    });

    it.each([
      ["looks like a heading", [paragraph("# not a heading")]],
      ["looks like a list", [paragraph("1. not a list"), paragraph("- not a list")]],
      ["looks like html", [paragraph("<b> &amp; &copy; &lt;")]],
      ["looks like a divider", [paragraph("---")]],
      [
        "has an image inside a list",
        [
          paragraph("a"),
          {
            type: "bulletList",
            content: [
              { type: "listItem", content: [paragraph("b"), { type: "paragraph", content: [image] }, paragraph("c")] },
            ],
          },
        ],
      ],
      [
        "contains a code fence",
        [{ type: "codeBlock", attrs: { language: null }, content: [{ type: "text", text: "a\n```\nb" }] }],
      ],
    ])("should give the same document after a reload when it %s", (_name, content) => {
      const editor = openContent(...content);
      expect(openMarkdown(editor.getMarkdown()).getJSON()).toEqual(editor.getJSON());
    });

    it("should keep a table with formatted cells, line breaks and images", () => {
      const editor = openMarkdown("| a | b |\n| --- | --- |\n| x \\| y | **c**<br>d |\n| ![i](/a.png) | |");
      expect(openMarkdown(editor.getMarkdown()).getJSON()).toEqual(editor.getJSON());
    });
  });
});
