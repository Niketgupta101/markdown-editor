import { LayoutGrid, List } from "lucide-react";
import ToolbarButton from "src/components/toolbar-button";
import { DocumentView } from "src/types/document.type";
import styles from "./view-switch.module.css";

export type ViewSwitchProps = {
  view: DocumentView;
  onChange: (view: DocumentView) => void;
};

export default function ViewSwitch({ view, onChange }: ViewSwitchProps) {
  return (
    <div role="group" aria-label="View" className={styles.switch}>
      <ToolbarButton label="Cards" aria-pressed={view === "cards"} onClick={() => onChange("cards")}>
        <LayoutGrid size={16} />
      </ToolbarButton>
      <ToolbarButton label="List" aria-pressed={view === "list"} onClick={() => onChange("list")}>
        <List size={16} />
      </ToolbarButton>
    </div>
  );
}
