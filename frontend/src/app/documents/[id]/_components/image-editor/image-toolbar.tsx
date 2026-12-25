import { Circle, Crop, Droplet, MoveUpRight, Square, Trash2, Type } from "lucide-react";
import ToolbarButton from "src/components/toolbar-button";
import { Tool } from "src/types/annotation.type";
import styles from "./styles.module.css";

const TOOLS = [
  { type: "rectangle", label: "Rectangle", icon: Square },
  { type: "ellipse", label: "Circle", icon: Circle },
  { type: "arrow", label: "Arrow", icon: MoveUpRight },
  { type: "text", label: "Text", icon: Type },
  { type: "blur", label: "Blur", icon: Droplet },
] as const;

// part of the user's image, so not from the theme
export const COLORS = [
  { name: "Red", value: "#d92d20" },
  { name: "Blue", value: "#1d5fd1" },
  { name: "Green", value: "#15803d" },
  { name: "Black", value: "#1c2326" },
];

export type ImageToolbarProps = {
  tool: Tool;
  color: string;
  hasColor: boolean;
  isShapeSelected: boolean;
  onToolChange: (tool: Tool) => void;
  onColorChange: (color: string) => void;
  onCrop: () => void;
  onDelete: () => void;
};

export default function ImageToolbar(props: ImageToolbarProps) {
  const { tool, color, hasColor, isShapeSelected, onToolChange, onColorChange, onCrop, onDelete } = props;

  return (
    <span className={styles.toolbarPlace}>
      <span
        role="toolbar"
        aria-label="Edit image"
        className={styles.toolbar}
        // keeps the image selected
        onMouseDown={(event) => event.preventDefault()}
      >
        {TOOLS.map(({ type, label, icon: Icon }) => (
          <ToolbarButton key={type} label={label} aria-pressed={tool === type} onClick={() => onToolChange(type)}>
            <Icon size={18} />
          </ToolbarButton>
        ))}
        <ToolbarButton label="Crop" onClick={onCrop}>
          <Crop size={18} />
        </ToolbarButton>

        <span className={styles.toolbarDivider} />
        {hasColor && (
          <>
            {COLORS.map(({ name, value }) => (
              <button
                key={value}
                type="button"
                aria-label={name}
                data-tooltip={name}
                aria-pressed={value === color}
                className={styles.color}
                style={{ background: value }}
                onClick={() => onColorChange(value)}
              />
            ))}
            {/* a selected shape's colours and delete button belong together */}
            {!isShapeSelected && <span className={styles.toolbarDivider} />}
          </>
        )}

        <ToolbarButton label={isShapeSelected ? "Delete shape" : "Delete image"} onClick={onDelete}>
          <Trash2 size={18} />
        </ToolbarButton>
      </span>
    </span>
  );
}
