import { Box, BoxHandle } from "src/types/annotation.type";
import { getStyle } from "src/utils/annotation.util";
import styles from "./styles.module.css";

export type BoxHandlesProps = {
  box: Box;
  area: Box;
  handles: BoxHandle[];
  className: string;
};

export default function BoxHandles({ box, area, handles, className }: BoxHandlesProps) {
  return (
    <span className={className} style={getStyle(box, area)}>
      {handles.map((handle) => (
        <span
          key={handle}
          className={styles.handle}
          data-handle={handle}
          style={{
            left: handle.includes("left") ? 0 : handle.includes("right") ? "100%" : "50%",
            top: handle.includes("top") ? 0 : handle.includes("bottom") ? "100%" : "50%",
          }}
        />
      ))}
    </span>
  );
}
