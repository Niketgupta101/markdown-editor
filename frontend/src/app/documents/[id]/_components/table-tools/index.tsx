import { Editor } from "@tiptap/core";
import { selectedRect } from "@tiptap/pm/tables";
import { useEditorState } from "@tiptap/react";
import { Ellipsis, EllipsisVertical, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SelectedCells, TablePart } from "src/types/table.type";
import { addToTableEnd } from "src/utils/table.util";
import styles from "./styles.module.css";
import TableMenu from "./table-menu";

type TableArea = {
  top: number;
  left: number;
  width: number;
  height: number;
};
type TableAreas = {
  table: TableArea;
  row: TableArea;
  column: TableArea;
};

export type TableToolsProps = {
  editor: Editor;
};

/** Shown around the table with the cursor: a handle for its row and column, and bars to make it larger. */
export default function TableTools({ editor }: TableToolsProps) {
  const cells = useEditorState({
    editor,
    selector: ({ editor }) => findSelectedCells(editor),
    equalityFn: areSameCells,
  });
  const [areas, setAreas] = useState<TableAreas>();
  const [openMenu, setOpenMenu] = useState<TablePart>();
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cells) {
      return;
    }

    // the table also moves when something above it changes, which changes the height of the document
    const observer = new ResizeObserver(() => setAreas(getTableAreas(cells, editor.view.dom)));
    observer.observe(cells.table);
    observer.observe(editor.view.dom);

    return () => {
      observer.disconnect();
      setOpenMenu(undefined);
    };
  }, [cells, editor]);

  // typing or clicking somewhere else closes the menu
  useEffect(() => {
    if (!openMenu) {
      return;
    }

    const closeMenu = (event: Event) => {
      const isInTools = event.type === "pointerdown" && toolsRef.current?.contains(event.target as Node);
      if (!isInTools) {
        setOpenMenu(undefined);
      }
    };
    window.addEventListener("pointerdown", closeMenu);
    window.addEventListener("keydown", closeMenu);

    return () => {
      window.removeEventListener("pointerdown", closeMenu);
      window.removeEventListener("keydown", closeMenu);
    };
  }, [openMenu]);

  if (!cells || !areas) {
    return null;
  }

  const toggleMenu = (part: TablePart) => setOpenMenu(openMenu === part ? undefined : part);
  const menuTop = openMenu === "row" ? areas.row.top + areas.row.height : areas.table.top;

  return (
    // keeps the focus in the table while clicking
    <div ref={toolsRef} className={styles.tools} onMouseDown={(event) => event.preventDefault()}>
      {openMenu && <div className={styles.highlight} style={areas[openMenu]} />}

      <button
        type="button"
        aria-label="Edit row"
        aria-expanded={openMenu === "row"}
        className={styles.rowHandle}
        style={{ top: areas.row.top, left: areas.table.left, height: areas.row.height }}
        onClick={() => toggleMenu("row")}
      >
        <EllipsisVertical size={12} />
      </button>
      <button
        type="button"
        aria-label="Edit column"
        aria-expanded={openMenu === "column"}
        className={styles.columnHandle}
        style={{ top: areas.table.top, left: areas.column.left, width: areas.column.width }}
        onClick={() => toggleMenu("column")}
      >
        <Ellipsis size={12} />
      </button>
      {openMenu && (
        // the menu of the last column stays inside the page
        <div
          className={styles.menuPlace}
          style={{ top: menuTop, left: `min(${areas[openMenu].left}px, 100% - 232px)` }}
        >
          <TableMenu editor={editor} part={openMenu} cells={cells} onClose={() => setOpenMenu(undefined)} />
        </div>
      )}

      <button
        type="button"
        aria-label="Add row at the end"
        className={styles.addRow}
        style={{ top: areas.table.top + areas.table.height, left: areas.table.left, width: areas.table.width }}
        onClick={() => addToTableEnd(editor, "row")}
      >
        <Plus size={12} />
      </button>
      <button
        type="button"
        aria-label="Add column at the end"
        className={styles.addColumn}
        style={{ top: areas.table.top, left: areas.table.left + areas.table.width, height: areas.table.height }}
        onClick={() => addToTableEnd(editor, "column")}
      >
        <Plus size={12} />
      </button>
    </div>
  );
}

const findSelectedCells = (editor: Editor): SelectedCells | null => {
  // without focus the user did not click into the table yet, and the editor may not be on the page
  if (!editor.isFocused || !editor.isActive("table")) {
    return null;
  }

  const { node } = editor.view.domAtPos(editor.state.selection.from);
  const table = (node instanceof Element ? node : node.parentElement)?.closest("table");
  if (!table) {
    return null;
  }

  const { top, bottom, left, right } = selectedRect(editor.state);
  return { table, top, bottom, left, right };
};

const areSameCells = (a: SelectedCells | null, b: SelectedCells | null) => {
  if (!a || !b) {
    return a === b;
  }

  return a.table === b.table && a.top === b.top && a.bottom === b.bottom && a.left === b.left && a.right === b.right;
};

/** Where the table and the selected row and column are inside the document. */
const getTableAreas = ({ table, top, bottom, left, right }: SelectedCells, document: HTMLElement): TableAreas => {
  const origin = document.getBoundingClientRect();
  const tableBox = table.getBoundingClientRect();
  const firstCell = table.rows[top].cells[left].getBoundingClientRect();
  const lastCell = table.rows[bottom - 1].cells[right - 1].getBoundingClientRect();

  const inDocument = {
    top: tableBox.top - origin.top,
    left: tableBox.left - origin.left,
    // a very wide table scrolls inside its parent
    width: Math.min(tableBox.width, table.parentElement!.clientWidth),
    height: tableBox.height,
  };

  return {
    table: inDocument,
    row: {
      ...inDocument,
      top: firstCell.top - origin.top,
      height: lastCell.bottom - firstCell.top,
    },
    column: {
      ...inDocument,
      left: firstCell.left - origin.left,
      width: lastCell.right - firstCell.left,
    },
  };
};
