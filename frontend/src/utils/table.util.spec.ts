import { Editor } from "@tiptap/core";
import { documentExtensions } from "src/app/documents/[id]/_extensions/document-extensions";
import { describe, expect, it } from "vitest";
import { addToTableEnd, deleteFromTable } from "./table.util";

/** Opens a table with the header "a b" and the rows "1 2" and "3 4", with the cursor in one of the cells. */
const openTable = (cellText: string) => {
  const editor = new Editor({
    element: document.createElement("div"),
    extensions: documentExtensions,
    content: "| a | b |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |",
    contentType: "markdown",
  });
  editor.commands.setTextSelection(findText(editor, cellText));

  return editor;
};

const findText = (editor: Editor, text: string) => {
  let textPosition = 0;
  editor.state.doc.descendants((node, position) => {
    if (node.text === text) {
      textPosition = position;
    }
  });

  return textPosition;
};

const getRows = (editor: Editor) => {
  return Array.from(editor.view.dom.querySelectorAll("tr"), (row) =>
    Array.from(row.cells, (cell) => `${cell.tagName === "TH" ? "#" : ""}${cell.textContent}`).join(" "),
  );
};

describe("table.util", () => {
  describe("addToTableEnd()", () => {
    it("should add a row at the end and put the cursor in it", () => {
      const editor = openTable("a");
      addToTableEnd(editor, "row");
      editor.commands.insertContent("new");

      expect(getRows(editor)).toEqual(["#a #b", "1 2", "3 4", "new "]);
    });

    it("should add a column at the end and put the cursor in its header", () => {
      const editor = openTable("3");
      addToTableEnd(editor, "column");
      editor.commands.insertContent("new");

      expect(getRows(editor)).toEqual(["#a #b #new", "1 2 ", "3 4 "]);
    });
  });

  describe("deleteFromTable()", () => {
    it("should delete the row with the cursor", () => {
      const editor = openTable("1");
      deleteFromTable(editor, "row");

      expect(getRows(editor)).toEqual(["#a #b", "3 4"]);
    });

    it("should make the next row the header when the header is deleted", () => {
      const editor = openTable("a");
      deleteFromTable(editor, "row");

      expect(getRows(editor)).toEqual(["#1 #2", "3 4"]);
    });

    it("should delete the column with the cursor", () => {
      const editor = openTable("4");
      deleteFromTable(editor, "column");

      expect(getRows(editor)).toEqual(["#a", "1", "3"]);
    });

    it("should delete the whole table with its last column", () => {
      const editor = openTable("1");
      deleteFromTable(editor, "column");
      deleteFromTable(editor, "column");

      expect(editor.view.dom.querySelector("table")).toBeNull();
    });
  });
});
