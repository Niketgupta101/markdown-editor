import { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { addColumn, addRow, selectedRect, TableMap } from "@tiptap/pm/tables";
import { TablePart } from "src/types/table.type";

/** Adds a row below or a column to the right of the whole table, and puts the cursor in it. */
export const addToTableEnd = (editor: Editor, part: TablePart) => {
  const { tr } = editor.state;
  const tableRect = selectedRect(editor.state);
  const { width, height } = tableRect.map;

  if (part === "row") {
    addRow(tr, tableRect, height);
  } else {
    addColumn(tr, tableRect, width);
  }

  const table = tr.doc.nodeAt(tableRect.tableStart - 1)!;
  const [row, column] = part === "row" ? [height, 0] : [0, width];
  const cellPosition = tableRect.tableStart + TableMap.get(table).positionAt(row, column, table);
  tr.setSelection(TextSelection.near(tr.doc.resolve(cellPosition + 1)));

  editor.view.dispatch(tr);
  editor.view.focus();
};

/** Deletes the row or column with the cursor. Without its last one, nothing is left of the table. */
export const deleteFromTable = (editor: Editor, part: TablePart) => {
  const { map, top, bottom, left, right } = selectedRect(editor.state);
  const isWholeTable = part === "row" ? bottom - top === map.height : right - left === map.width;
  const chain = editor.chain().focus();

  if (isWholeTable) {
    chain.deleteTable().run();
  }
  // a markdown table always has a header, so the next row becomes it
  else if (part === "row" && top === 0) {
    chain.deleteRow().toggleHeaderRow().run();
  } else if (part === "row") {
    chain.deleteRow().run();
  } else {
    chain.deleteColumn().run();
  }
};
