import { Marked } from "marked";
import { readFileSync } from "node:fs";
import { escapeHtml } from "../../utils/html.util.js";
import { FONT_STYLES } from "./pdf-fonts.util.js";
import type { PdfContent } from "./types/pdf-content.type.js";

const IMAGE_EDIT_URL = /^\/api\/image-edits\/([\w-]+)\/image$/;
const STYLES = readFileSync(new URL("./pdf-html.css", import.meta.url), "utf8");

/** Turns markdown into the page that is printed, and lists the images it needs beside it. */
export const renderPdfHtml = ({ title, markdown }: PdfContent) => {
  const imageEditIds = new Set<string>();

  const marked = new Marked({
    walkTokens(token) {
      const imageEditId = token.type === "image" && IMAGE_EDIT_URL.exec(token.href)?.[1];

      if (!imageEditId) {
        return;
      }

      imageEditIds.add(imageEditId);
      token.href = getImageFileName(imageEditId);
    },
    renderer: {
      // shown as text, so html inside a document cannot change the page
      html: ({ text }) => (/^<br\s*\/?>$/i.test(text) ? text : escapeHtml(text)),
    },
  });

  const body = marked.parse(markdown, { async: false });
  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(title)}</title>
    <style>${FONT_STYLES}${STYLES}</style>
  </head>
  <body>${body}</body>
</html>`;

  return { html, imageEditIds: [...imageEditIds] };
};

export const getImageFileName = (imageEditId: string) => {
  return `image-${imageEditId}`;
};
