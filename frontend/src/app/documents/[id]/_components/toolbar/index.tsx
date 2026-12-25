import { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Bold, Code, Italic, Redo2, Strikethrough, Undo2 } from "lucide-react";
import ToolbarButton from "src/components/toolbar-button";
import { contentBlocks } from "../../document-block.constants";
import LinkButton from "./link-button";
import styles from "./styles.module.css";
import TextTypeMenu from "./text-type-menu";

const TEXT_STYLES = [
  { name: "bold", label: "Bold (⌘B)", icon: Bold },
  { name: "italic", label: "Italic (⌘I)", icon: Italic },
  { name: "strike", label: "Strikethrough", icon: Strikethrough },
  { name: "code", label: "Code", icon: Code },
];

export type ToolbarProps = {
  editor: Editor;
};

export default function Toolbar({ editor }: ToolbarProps) {
  const { activeNames, canUndo, canRedo } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      activeNames: [...TEXT_STYLES.map((it) => it.name), ...contentBlocks.map((it) => it.nodeName)].filter(
        (name) => name && editor.isActive(name),
      ),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  return (
    <div role="toolbar" aria-label="Formatting" className={styles.toolbar}>
      <ToolbarButton label="Undo (⌘Z)" disabled={!canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 size={18} />
      </ToolbarButton>
      <ToolbarButton label="Redo (⌘⇧Z)" disabled={!canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 size={18} />
      </ToolbarButton>
      <span className={styles.divider} />

      <TextTypeMenu editor={editor} />
      <span className={styles.divider} />

      {TEXT_STYLES.map(({ name, label, icon: Icon }) => (
        <ToolbarButton
          key={name}
          label={label}
          aria-pressed={activeNames.includes(name)}
          onClick={() => editor.chain().focus().toggleMark(name).run()}
        >
          <Icon size={18} />
        </ToolbarButton>
      ))}
      <LinkButton editor={editor} />
      <span className={styles.divider} />

      {contentBlocks.map(({ label, icon: Icon, nodeName, insert }) => (
        <ToolbarButton
          key={label}
          label={label}
          aria-pressed={nodeName ? activeNames.includes(nodeName) : undefined}
          onClick={() => insert(editor)}
        >
          <Icon size={18} />
        </ToolbarButton>
      ))}
    </div>
  );
}
