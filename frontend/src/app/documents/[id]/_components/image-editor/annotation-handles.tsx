import { Annotation, Box, Handle } from "src/types/annotation.type";
import { getBounds, getStyle } from "src/utils/annotation.util";
import styles from "./styles.module.css";

export type AnnotationHandlesProps = {
  annotation: Annotation;
  area: Box;
};

/** The outline and drag points of the selected annotation, only where the image is visible. */
export default function AnnotationHandles({ annotation, area }: AnnotationHandlesProps) {
  // a crop can hide a part of the annotation
  const visiblePoints = getHandlePoints(annotation).filter(
    (it) => it.x >= area.x && it.x <= area.x + area.width && it.y >= area.y && it.y <= area.y + area.height,
  );

  return (
    <>
      {annotation.type !== "arrow" && (
        <span className={styles.outlineArea}>
          <span className={styles.outline} data-type={annotation.type} style={getStyle(getBounds(annotation), area)} />
        </span>
      )}
      {visiblePoints.map(({ handle, x, y }) => (
        <span key={handle} className={styles.handle} data-handle={handle} style={getStyle({ x, y }, area)} />
      ))}
    </>
  );
}

const getHandlePoints = (annotation: Annotation): { handle: Handle; x: number; y: number }[] => {
  if (annotation.type === "arrow") {
    const { startX, startY, endX, endY } = annotation;
    return [
      { handle: "start", x: startX, y: startY },
      { handle: "end", x: endX, y: endY },
    ];
  }

  const { x, y, width, height } = getBounds(annotation);
  const bottomRight = { handle: "bottom-right", x: x + width, y: y + height } as const;
  if (annotation.type === "text") {
    return [bottomRight];
  }

  return [
    { handle: "top-left", x, y },
    { handle: "top-right", x: x + width, y },
    { handle: "bottom-left", x, y: y + height },
    bottomRight,
  ];
};
