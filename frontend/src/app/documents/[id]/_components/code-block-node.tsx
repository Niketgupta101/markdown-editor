import { NodeViewContent, NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import ToolbarButton from "src/components/toolbar-button";
import { noticeService } from "src/services/notice.service";
import { useTimeout } from "usehooks-ts";
import styles from "./code-block-node.module.css";

const COPIED_DURATION = 2000;

/** A code block with a button to copy its code. */
export default function CodeBlockNode({ node }: NodeViewProps) {
  const [isCopied, setIsCopied] = useState(false);
  useTimeout(() => setIsCopied(false), isCopied ? COPIED_DURATION : null);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(node.textContent);
      setIsCopied(true);
    } catch (error) {
      noticeService.showError("Could not copy the code.", error);
    }
  };

  return (
    <NodeViewWrapper className={styles.codeBlock}>
      {/* tiptap would wrap long lines, here they scroll */}
      <NodeViewContent<"pre"> as="pre" style={{ whiteSpace: "pre" }} />
      <span
        contentEditable={false}
        className={styles.copy}
        // keeps the cursor where it is
        onMouseDown={(event) => event.preventDefault()}
      >
        <ToolbarButton label={isCopied ? "Copied" : "Copy code"} onClick={copyCode}>
          {isCopied ? <Check size={16} /> : <Copy size={16} />}
        </ToolbarButton>
      </span>
    </NodeViewWrapper>
  );
}
