import CodeBlock from "@tiptap/extension-code-block";
import { ReactNodeViewRenderer } from "@tiptap/react";
import CodeBlockNode from "../_components/code-block-node";

/** A code block that can be copied, and that may contain a code fence itself. */
export const DocumentCodeBlock = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockNode, { contentDOMElementTag: "code" });
  },

  // writes a longer fence than the ones inside the code
  renderMarkdown(node, helpers) {
    const code = helpers.renderChildren(node.content ?? []);
    const longestFence = Math.max(2, ...(code.match(/`{3,}/g) ?? []).map((fence) => fence.length));
    const fence = "`".repeat(longestFence + 1);

    return `${fence}${node.attrs?.language ?? ""}\n${code}\n${fence}`;
  },
});
