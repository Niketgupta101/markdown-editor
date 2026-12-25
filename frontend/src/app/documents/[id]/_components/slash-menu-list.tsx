import styles from "src/components/menu/styles.module.css";
import { DocumentBlock } from "src/types/document-block.type";

export type SlashMenuListProps = {
  blocks: DocumentBlock[];
  selectedIndex: number;
  onSelect: (block: DocumentBlock) => void;
};

export default function SlashMenuList({ blocks, selectedIndex, onSelect }: SlashMenuListProps) {
  if (blocks.length === 0) {
    return null;
  }

  return (
    <div role="listbox" aria-label="Add a block" className={styles.menu}>
      {blocks.map((block, index) => (
        <button
          key={block.label}
          type="button"
          role="option"
          aria-selected={index === selectedIndex}
          ref={(button) => {
            if (button && index === selectedIndex) {
              scrollMenuTo(button);
            }
          }}
          // keeps the cursor in the document
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onSelect(block)}
        >
          <block.icon size={18} /> {block.label}
        </button>
      ))}
    </div>
  );
}

/** scrollIntoView would also scroll the page. */
const scrollMenuTo = (button: HTMLButtonElement) => {
  const menu = button.parentElement!;
  const buttonBottom = button.offsetTop + button.offsetHeight;

  if (button.offsetTop < menu.scrollTop) {
    menu.scrollTop = button.offsetTop;
  } else if (buttonBottom > menu.scrollTop + menu.clientHeight) {
    menu.scrollTop = buttonBottom - menu.clientHeight;
  }
};
