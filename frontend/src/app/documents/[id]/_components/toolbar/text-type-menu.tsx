import { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  ChevronDown,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Pilcrow,
  LucideIcon,
} from "lucide-react";
import { useState } from "react";
import menuStyles from "src/components/menu/styles.module.css";
import styles from "./styles.module.css";

type TextType = {
  label: string;
  icon: LucideIcon;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
};

const PARAGRAPH: TextType = { label: "Paragraph", icon: Pilcrow };
const HEADINGS: TextType[] = [
  { label: "Heading 1", icon: Heading1, level: 1 },
  { label: "Heading 2", icon: Heading2, level: 2 },
  { label: "Heading 3", icon: Heading3, level: 3 },
];
// rare, so they only show up when the document has one
const SMALL_HEADINGS: TextType[] = [
  { label: "Heading 4", icon: Heading4, level: 4 },
  { label: "Heading 5", icon: Heading5, level: 5 },
  { label: "Heading 6", icon: Heading6, level: 6 },
];

export type TextTypeMenuProps = {
  editor: Editor;
};

/** Turns the current line into a paragraph or a heading. */
export default function TextTypeMenu({ editor }: TextTypeMenuProps) {
  const currentLevel = useEditorState({
    editor,
    selector: ({ editor }): TextType["level"] => editor.getAttributes("heading").level,
  });
  const [isOpen, setIsOpen] = useState(false);
  const currentType = [...HEADINGS, ...SMALL_HEADINGS].find((it) => it.level === currentLevel) ?? PARAGRAPH;
  const textTypes = [PARAGRAPH, ...HEADINGS, ...SMALL_HEADINGS.filter((textType) => textType === currentType)];

  const changeTextType = ({ level }: TextType) => {
    setIsOpen(false);

    if (level) {
      editor.chain().focus().setHeading({ level }).run();
    } else {
      editor.chain().focus().setParagraph().run();
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent) => {
    const { activeElement } = document;

    if (event.key === "Escape") {
      setIsOpen(false);
      editor.commands.focus();
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const isDown = event.key === "ArrowDown";
      const nextButton = isDown ? activeElement?.nextElementSibling : activeElement?.previousElementSibling;

      // the page would scroll
      event.preventDefault();
      if (nextButton instanceof HTMLElement) {
        nextButton.focus();
      }
    }
  };

  return (
    <div
      // clicking inside does not move the focus, so losing it always means the user went somewhere else
      onMouseDown={(event) => event.preventDefault()}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-label={`Text type: ${currentType.label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={styles.textType}
        onClick={() => setIsOpen(!isOpen)}
      >
        {currentType.label} <ChevronDown size={14} />
      </button>

      {isOpen && (
        <div className={styles.textTypeMenu}>
          <div role="menu" className={menuStyles.menu} onKeyDown={handleMenuKeyDown}>
            {textTypes.map((textType) => (
              <button
                key={textType.label}
                type="button"
                role="menuitemradio"
                aria-checked={textType === currentType}
                autoFocus={textType === currentType}
                onClick={() => changeTextType(textType)}
              >
                <textType.icon size={16} /> {textType.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
