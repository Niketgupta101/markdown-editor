import { useEffect, useRef, useState } from "react";
import { Annotation, Box, Handle, Point, Tool } from "src/types/annotation.type";
import { ImageEdit } from "src/types/image-edit.type";
import { clamp, findAnnotationAt, getBounds, moveAnnotation, resizeAnnotation } from "src/utils/annotation.util";
import AnnotatedImage from "./annotated-image";
import AnnotationHandles from "./annotation-handles";
import AnnotationTextInput from "./annotation-text-input";
import CropDialog from "./crop-dialog";
import ImageToolbar, { COLORS } from "./image-toolbar";
import styles from "./styles.module.css";

export type ImageEditorProps = {
  imageEdit: ImageEdit;
  area: Box;
  alt: string;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (change: { annotations?: Annotation[]; crop?: Box | null }) => void;
  onDelete: () => void;
  onLeave: (shouldAddParagraph: boolean) => void;
};

// what the mouse is doing, from pressing to releasing it
type Drag = {
  original: Annotation;
  isNew: boolean;
  start: Point;
  handle?: Handle;
};

// in pixels on the screen
const CLICK_TOLERANCE = 6;
const MIN_DRAG_DISTANCE = 4;

export default function ImageEditor(props: ImageEditorProps) {
  const { imageEdit, area, alt, isSelected, onSelect, onChange, onDelete, onLeave } = props;
  const { image, annotations } = imageEdit;

  const canvasRef = useRef<HTMLSpanElement>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState(COLORS[0].value);
  const [selectedId, setSelectedId] = useState<string>();
  const [drag, setDrag] = useState<Drag>();
  // the annotation being dragged or typed, saved when the user is done
  const [changed, setChanged] = useState<Annotation>();
  const [isTyping, setIsTyping] = useState(false);
  const [isCropping, setIsCropping] = useState(false);

  // leaving the image ends everything that was going on
  const [wasSelected, setWasSelected] = useState(isSelected);
  if (wasSelected !== isSelected) {
    setWasSelected(isSelected);
    if (!isSelected) {
      setTool("select");
      setSelectedId(undefined);
    }
  }

  const shownAnnotations = changed ? replaceAnnotation(annotations, changed) : annotations;
  const selected = isSelected ? shownAnnotations.find((it) => it.id === selectedId) : undefined;

  const handlePointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) {
      return;
    }

    // the first click selects the image, and the shape under it
    if (!isSelected) {
      onSelect();
    }

    const point = getPoint(event);
    const handle = (event.target as HTMLElement).dataset.handle as Handle | undefined;

    if (isSelected && tool !== "select") {
      return startDrawing(tool, point, event);
    }

    const target = handle ? selected : findAnnotationAt(annotations, point, CLICK_TOLERANCE * getScale());
    setSelectedId(target?.id);
    // without a shape under the mouse, the browser drags the whole image
    if (!target) {
      return;
    }

    event.preventDefault();
    canvasRef.current?.setPointerCapture(event.pointerId);
    setDrag({ original: target, isNew: false, start: point, handle });
  };

  const startDrawing = (tool: Exclude<Tool, "select">, point: Point, event: React.PointerEvent) => {
    // the browser would move the focus and start selecting text
    event.preventDefault();

    const annotation = createAnnotation(tool, point);
    setTool("select");
    setSelectedId(annotation.id);
    setChanged(annotation);

    if (tool === "text") {
      return setIsTyping(true);
    }

    canvasRef.current?.setPointerCapture(event.pointerId);
    setDrag({ original: annotation, isNew: true, start: point, handle: tool === "arrow" ? "end" : "bottom-right" });
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!drag) {
      return;
    }

    const point = getPoint(event);
    const distance = { x: point.x - drag.start.x, y: point.y - drag.start.y };
    // a small movement during a click is not a drag
    if (!changed && Math.hypot(distance.x, distance.y) < MIN_DRAG_DISTANCE * getScale()) {
      return;
    }

    setChanged(
      drag.handle
        ? resizeAnnotation({ shape: drag.original, handle: drag.handle, point, isConstrained: event.shiftKey })
        : moveAnnotation(drag.original, distance, image),
    );
  };

  const handlePointerUp = () => {
    setDrag(undefined);
    if (!drag || !changed) {
      return;
    }

    const { width, height } = getBounds(changed);
    const minSize = MIN_DRAG_DISTANCE * getScale();
    const isTooSmall =
      changed.type === "arrow" ? Math.hypot(width, height) < minSize : width < minSize || height < minSize;
    if (!isTooSmall) {
      return saveAnnotation(changed);
    }

    // a click without dragging draws nothing
    setChanged(undefined);
    if (drag.isNew) {
      setSelectedId(undefined);
    }
  };

  const handleDoubleClick = () => {
    if (selected?.type !== "text") {
      return;
    }
    setChanged(selected);
    setIsTyping(true);
  };

  const saveAnnotation = (annotation: Annotation) => {
    setChanged(undefined);
    onChange({ annotations: replaceAnnotation(annotations, annotation) });
  };

  const finishTyping = (text: string | null) => {
    setIsTyping(false);
    setChanged(undefined);
    if (changed?.type !== "text" || text === null || text === changed.text) {
      return;
    }

    if (text.trim()) {
      onChange({ annotations: replaceAnnotation(annotations, { ...changed, text: text.trim() }) });
    } else if (changed.text) {
      deleteAnnotation(changed.id);
    }
  };

  const deleteAnnotation = (id: string) => {
    setSelectedId(undefined);
    onChange({ annotations: annotations.filter((annotation) => annotation.id !== id) });
  };

  const changeColor = (newColor: string) => {
    setColor(newColor);
    if (selected && "color" in selected) {
      saveAnnotation({ ...selected, color: newColor });
    }
  };

  const createAnnotation = (tool: Exclude<Tool, "select">, { x, y }: Point): Annotation => {
    const id = crypto.randomUUID();

    if (tool === "arrow") {
      return { id, type: tool, color, startX: x, startY: y, endX: x, endY: y };
    }
    if (tool === "text") {
      // readable at the size the image is shown
      const fontSize = Math.round(18 * getScale());
      return { id, type: tool, color, x, y: Math.max(0, y - fontSize / 2), fontSize, text: "" };
    }
    if (tool === "blur") {
      return { id, type: tool, x, y, width: 0, height: 0 };
    }

    return { id, type: tool, color, x, y, width: 0, height: 0 };
  };

  // pixels of the original image for one pixel on the screen
  const getScale = () => {
    return area.width / (canvasRef.current?.getBoundingClientRect().width || area.width);
  };

  const getPoint = (event: React.PointerEvent): Point => {
    const { left, top } = canvasRef.current!.getBoundingClientRect();
    const scale = getScale();

    return {
      x: clamp(area.x + (event.clientX - left) * scale, area.x, area.x + area.width),
      y: clamp(area.y + (event.clientY - top) * scale, area.y, area.y + area.height),
    };
  };

  useImageKeys(isSelected && !isTyping && !isCropping, {
    onDelete: () => (selected ? deleteAnnotation(selected.id) : onDelete()),
    onEnter: () => onLeave(true),
    onEscape: () => {
      if (tool !== "select") {
        setTool("select");
      } else if (selected) {
        setSelectedId(undefined);
      } else {
        onLeave(false);
      }
    },
  });

  return (
    <>
      {isSelected && (
        <ImageToolbar
          tool={tool}
          color={selected && "color" in selected ? selected.color : color}
          hasColor={selected ? "color" in selected : tool !== "select" && tool !== "blur"}
          isShapeSelected={selected !== undefined}
          onToolChange={(newTool) => {
            setSelectedId(undefined);
            setTool(newTool === tool ? "select" : newTool);
          }}
          onColorChange={changeColor}
          onCrop={() => setIsCropping(true)}
          onDelete={() => (selected ? deleteAnnotation(selected.id) : onDelete())}
        />
      )}

      <span
        ref={canvasRef}
        className={styles.canvas}
        data-selected={isSelected}
        data-drawing={tool !== "select"}
        draggable={tool === "select" && !isTyping}
        onPointerDown={isTyping ? undefined : handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          setDrag(undefined);
          setChanged(undefined);
        }}
        onDoubleClick={handleDoubleClick}
      >
        <AnnotatedImage
          image={image}
          annotations={isTyping ? shownAnnotations.filter((it) => it.id !== changed?.id) : shownAnnotations}
          area={area}
          alt={alt}
        />
        {selected && !isTyping && <AnnotationHandles annotation={selected} area={area} />}
        {isTyping && changed?.type === "text" && (
          <AnnotationTextInput annotation={changed} area={area} onFinish={finishTyping} />
        )}
      </span>

      {isCropping && (
        <CropDialog
          imageEdit={imageEdit}
          onClose={() => setIsCropping(false)}
          onSave={(crop) => {
            setIsCropping(false);
            onChange({ crop });
          }}
        />
      )}
    </>
  );
}

type ImageKeyHandlers = {
  onDelete: () => void;
  onEnter: () => void;
  onEscape: () => void;
};

/** Handles keys for the selected image, before the text editor would replace the whole image. */
const useImageKeys = (isActive: boolean, handlers: ImageKeyHandlers) => {
  const latestHandlers = useRef(handlers);
  useEffect(() => {
    latestHandlers.current = handlers;
  });

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey) {
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        latestHandlers.current.onDelete();
      } else if (event.key === "Enter") {
        latestHandlers.current.onEnter();
      } else if (event.key === "Escape") {
        latestHandlers.current.onEscape();
      }
      // typing a letter would replace the image
      else if (event.key.length > 1) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [isActive]);
};

const replaceAnnotation = (annotations: Annotation[], changed: Annotation) => {
  if (!annotations.some((it) => it.id === changed.id)) {
    return [...annotations, changed];
  }

  return annotations.map((annotation) => (annotation.id === changed.id ? changed : annotation));
};
