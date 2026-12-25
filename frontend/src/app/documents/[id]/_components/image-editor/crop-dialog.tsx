import { useRef, useState } from "react";
import Button from "src/components/button";
import dialogStyles from "src/components/dialog/styles.module.css";
import { Box, BoxHandle, Point } from "src/types/annotation.type";
import { ImageEdit } from "src/types/image-edit.type";
import { clamp, resizeBox } from "src/utils/annotation.util";
import AnnotatedImage from "./annotated-image";
import BoxHandles from "./box-handles";
import styles from "./styles.module.css";

const HANDLES: BoxHandle[] = ["top-left", "top", "top-right", "right", "bottom-right", "bottom", "bottom-left", "left"];
const MIN_CROP_SIZE = 20;

type Drag = {
  original: Box;
  start: Point;
  handle?: BoxHandle;
};
export type CropDialogProps = {
  imageEdit: ImageEdit;
  onSave: (crop: Box | null) => void;
  onClose: () => void;
};

export default function CropDialog({ imageEdit: { image, crop, annotations }, onSave, onClose }: CropDialogProps) {
  const wholeImage = { x: 0, y: 0, width: image.width, height: image.height };
  const canvasRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box>(crop ?? wholeImage);
  const [drag, setDrag] = useState<Drag>();

  const getPoint = (event: React.PointerEvent): Point => {
    const { left, top, width, height } = canvasRef.current!.getBoundingClientRect();
    return {
      x: clamp(((event.clientX - left) / width) * image.width, 0, image.width),
      y: clamp(((event.clientY - top) / height) * image.height, 0, image.height),
    };
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    event.preventDefault();
    canvasRef.current?.setPointerCapture(event.pointerId);
    const handle = (event.target as HTMLElement).dataset.handle as BoxHandle | undefined;
    setDrag({ original: box, start: getPoint(event), handle });
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!drag) {
      return;
    }

    const { original, start, handle } = drag;
    const point = getPoint(event);
    const newBox = handle
      ? resizeBox({ shape: original, handle, point, isConstrained: event.shiftKey })
      : {
          ...original,
          x: clamp(original.x + point.x - start.x, 0, image.width - original.width),
          y: clamp(original.y + point.y - start.y, 0, image.height - original.height),
        };

    const croppedBox = toWholePixels(newBox, wholeImage);
    if (croppedBox.width >= MIN_CROP_SIZE && croppedBox.height >= MIN_CROP_SIZE) {
      setBox(croppedBox);
    }
  };

  const isWholeImage = box.width === image.width && box.height === image.height;

  return (
    <dialog
      className={`${dialogStyles.dialog} ${styles.cropDialog}`}
      aria-label="Crop image"
      ref={(dialog) => {
        if (dialog && !dialog.open) {
          dialog.showModal();
        }
      }}
      onClose={onClose}
    >
      <div
        ref={canvasRef}
        className={styles.cropCanvas}
        // as large as fits, without changing its proportions
        style={{
          aspectRatio: `${image.width} / ${image.height}`,
          width: `min(80vw, ${(image.width / image.height) * 70}vh)`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDrag(undefined)}
        onPointerCancel={() => setDrag(undefined)}
      >
        <AnnotatedImage image={image} annotations={annotations} area={wholeImage} alt="" />
        <div className={styles.cropShade}>
          <BoxHandles box={box} area={wholeImage} handles={[]} className={styles.cropHole} />
        </div>
        <BoxHandles box={box} area={wholeImage} handles={HANDLES} className={styles.cropBox} />
      </div>

      <div className={dialogStyles.actions}>
        <Button variant="secondary" disabled={isWholeImage} onClick={() => setBox(wholeImage)}>
          Reset crop
        </Button>
        <span className={styles.space} />
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => onSave(isWholeImage ? null : box)}>Apply</Button>
      </div>
    </dialog>
  );
}

const toWholePixels = ({ x, y, width, height }: Box, wholeImage: Box): Box => {
  const left = Math.round(x);
  const top = Math.round(y);

  return {
    x: left,
    y: top,
    width: Math.min(Math.round(x + width), wholeImage.width) - left,
    height: Math.min(Math.round(y + height), wholeImage.height) - top,
  };
};
