import { EditorContent, useEditor } from "@tiptap/react";
import { documentExtensions } from "../_extensions/document-extensions";
import styles from "./document-editor.module.css";

export type DocumentPreviewProps = {
  markdown: string;
};

export default function DocumentPreview({ markdown }: DocumentPreviewProps) {
  const editor = useEditor({
    extensions: documentExtensions,
    content: markdown,
    contentType: "markdown",
    immediatelyRender: true,
    editable: false,
    editorProps: {
      attributes: {
        class: styles.content,
        "aria-label": "Preview",
      },
    },
  });

  return (
    <div className={styles.page}>
      <EditorContent editor={editor} />
    </div>
  );
}
