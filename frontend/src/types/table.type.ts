export type TablePart = "row" | "column";

// the selected cells, or the one with the cursor
export type SelectedCells = {
  table: HTMLTableElement;
  top: number;
  bottom: number;
  left: number;
  right: number;
};
