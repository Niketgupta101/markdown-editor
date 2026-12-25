import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";

// headings, lists, quotes, code blocks, tables, and bold, code or links inside a text
const MARKDOWN =
  /^#{1,6} |^\s*([-*+]|\d+[.)]) |^> |^```|^\|.*\|\s*$|\*\*[^\s*][^*]*\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)/m;

/** Shows pasted markdown as formatted text. */
export const PasteMarkdown = Extension.create({
  name: "pasteMarkdown",

  addProseMirrorPlugins() {
    const { editor } = this;

    return [
      new Plugin({
        props: {
          handlePaste(_view, event) {
            const { clipboardData } = event;
            const text = clipboardData?.getData("text/plain");
            if (!clipboardData || !text || !MARKDOWN.test(text) || editor.isActive("codeBlock")) {
              return false;
            }

            // formatted text from a website is pasted as it is. vs code adds html too, but only for its colours
            const isFormatted =
              clipboardData.types.includes("text/html") && !clipboardData.types.includes("vscode-editor-data");
            if (isFormatted) {
              return false;
            }

            return editor.commands.insertContent(text, { contentType: "markdown" });
          },
        },
      }),
    ];
  },
});
