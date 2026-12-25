import { JSONContent } from "@tiptap/core";
import Paragraph from "@tiptap/extension-paragraph";
import { Markdown } from "@tiptap/markdown";

/** Tiptap's markdown support, with text escaped only where markdown would misread it. */
export const DocumentMarkdown = Markdown.extend({
  onBeforeCreate(event) {
    this.parent?.(event);
    // NOTE: tiptap has no option for this. it writes every "&" as "&amp;", and leaves "# " at the start of a text
    Object.assign(this.storage.manager, { encodeTextForMarkdown: escapeText });
  },
});

/** Keeps an image inside its paragraph, as markdown does, so a list step can hold a screenshot. */
export const DocumentParagraph = Paragraph.extend({
  parseMarkdown(token, helpers) {
    const [firstToken, ...otherTokens] = token.tokens ?? [];
    const isOnlyImage = firstToken?.type === "image" && otherTokens.length === 0;
    if (isOnlyImage) {
      return { type: "paragraph", content: helpers.parseInline([firstToken]) };
    }

    return this.parent?.(token, helpers) ?? [];
  },
});

const escapeText = (text: string, node: JSONContent, parentNode?: JSONContent) => {
  const isCode = parentNode?.type === "codeBlock" || node.marks?.some((it) => it.type === "code");
  if (isCode) {
    return text;
  }

  const escapedText = text
    .replace(/[\\`*_[\]~]/g, "\\$&")
    // only what would be read as a symbol such as "&copy;", or as an html tag
    .replace(/&(?=#?\w+;)/g, "&amp;")
    .replace(/<(?=[a-z/!?])/gi, "&lt;");

  return isStartOfLine(node, parentNode) ? escapeLineStart(escapedText) : escapedText;
};

const isStartOfLine = (node: JSONContent, parentNode?: JSONContent) => {
  const index = parentNode?.content?.indexOf(node) ?? -1;

  return index === 0 || parentNode?.content?.[index - 1]?.type === "hardBreak";
};

// a text such as "1. " or "# " would become a list or heading, and spaces before it a code block
const escapeLineStart = (text: string) => {
  return text
    .trimStart()
    .replace(/^([-+=](?=[\s=-]|$)|>|#{1,6}(?=\s|$))/, "\\$1")
    .replace(/^(\d+)([.)])(?=\s|$)/, "$1\\$2");
};
