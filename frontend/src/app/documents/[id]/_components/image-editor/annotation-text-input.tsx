import { useState } from "react";
import { Box, TextAnnotation } from "src/types/annotation.type";
import { getStyle } from "src/utils/annotation.util";
import styles from "./styles.module.css";

export type AnnotationTextInputProps = {
  annotation: TextAnnotation;
  area: Box;
  // null when the user cancelled
  onFinish: (text: string | null) => void;
};

/** Edits a text exactly where it is shown on the image. */
export default function AnnotationTextInput({ annotation, area, onFinish }: AnnotationTextInputProps) {
  const [text, setText] = useState(annotation.text);
  const { x, y, fontSize, color } = annotation;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      onFinish(null);
    }
  };

  return (
    <input
      autoFocus
      aria-label="Text on the image"
      className={styles.textInput}
      maxLength={500}
      placeholder="Text"
      value={text}
      // cqw is one percent of the width the image is shown at
      style={{ ...getStyle({ x, y }, area), color, fontSize: `${(fontSize / area.width) * 100}cqw` }}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => onFinish(text)}
      onKeyDown={handleKeyDown}
    />
  );
}
