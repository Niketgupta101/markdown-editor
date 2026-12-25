import { Editor } from "@tiptap/core";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Trash2, LucideIcon } from "lucide-react";
import styles from "src/components/menu/styles.module.css";
import { SelectedCells, TablePart } from "src/types/table.type";
import { deleteFromTable } from "src/utils/table.util";

export type TableMenuProps = {
  editor: Editor;
  part: TablePart;
  cells: SelectedCells;
  onClose: () => void;
};
type Action = {
  label: string;
  icon: LucideIcon;
  run: () => void;
};

export default function TableMenu({ editor, part, cells, onClose }: TableMenuProps) {
  const actions = part === "row" ? getRowActions(editor, cells) : getColumnActions(editor, cells);

  return (
    <div role="menu" className={styles.menu} ref={(menu) => menu?.scrollIntoView({ block: "nearest" })}>
      {actions.map(({ label, icon: Icon, run }) => (
        <button
          key={label}
          type="button"
          role="menuitem"
          onClick={() => {
            run();
            onClose();
          }}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );
}

const getRowActions = (editor: Editor, { top, bottom }: SelectedCells): Action[] => {
  const insertAbove = {
    label: "Insert row above",
    icon: ArrowUp,
    run: () => editor.chain().focus().addRowBefore().run(),
  };

  return [
    // the header stays the first row, as in markdown
    ...(top > 0 ? [insertAbove] : []),
    { label: "Insert row below", icon: ArrowDown, run: () => editor.chain().focus().addRowAfter().run() },
    {
      label: bottom - top > 1 ? `Delete ${bottom - top} rows` : "Delete row",
      icon: Trash2,
      run: () => deleteFromTable(editor, "row"),
    },
    getDeleteTableAction(editor),
  ];
};

const getColumnActions = (editor: Editor, { left, right }: SelectedCells): Action[] => {
  return [
    { label: "Insert column left", icon: ArrowLeft, run: () => editor.chain().focus().addColumnBefore().run() },
    { label: "Insert column right", icon: ArrowRight, run: () => editor.chain().focus().addColumnAfter().run() },
    {
      label: right - left > 1 ? `Delete ${right - left} columns` : "Delete column",
      icon: Trash2,
      run: () => deleteFromTable(editor, "column"),
    },
    getDeleteTableAction(editor),
  ];
};

const getDeleteTableAction = (editor: Editor): Action => {
  return { label: "Delete table", icon: Trash2, run: () => editor.chain().focus().deleteTable().run() };
};
