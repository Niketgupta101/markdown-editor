import { Annotation, ArrowAnnotation, Box, Handle, Point, TextAnnotation } from "src/types/annotation.type";
import { ImageEdit } from "src/types/image-edit.type";
import { Image } from "src/types/image.type";

type ResizeParams<T> = {
  shape: T;
  handle: Handle;
  point: Point;
  isConstrained: boolean;
};

const MIN_FONT_SIZE = 8;

/** Finds what the user clicked. The smallest match wins, so a shape inside a larger one stays reachable. */
export const findAnnotationAt = (annotations: Annotation[], point: Point, tolerance: number) => {
  const matches = annotations.filter((annotation) => {
    if (annotation.type === "arrow") {
      return getDistanceToArrow(annotation, point) <= tolerance;
    }

    const { x, y, width, height } = getBounds(annotation);
    return (
      point.x >= x - tolerance &&
      point.x <= x + width + tolerance &&
      point.y >= y - tolerance &&
      point.y <= y + height + tolerance
    );
  });

  return matches.sort((a, b) => getArea(a) - getArea(b))[0];
};

export const moveAnnotation = (annotation: Annotation, distance: Point, image: Image): Annotation => {
  const bounds = getBounds(annotation);
  const x = clamp(distance.x, -bounds.x, image.width - bounds.x - bounds.width);
  const y = clamp(distance.y, -bounds.y, image.height - bounds.y - bounds.height);

  if (annotation.type !== "arrow") {
    return { ...annotation, x: annotation.x + x, y: annotation.y + y };
  }

  return {
    ...annotation,
    startX: annotation.startX + x,
    startY: annotation.startY + y,
    endX: annotation.endX + x,
    endY: annotation.endY + y,
  };
};

/** Moves one handle of an annotation. Holding shift gives squares, circles and straight arrows. */
export const resizeAnnotation = ({ shape, ...params }: ResizeParams<Annotation>): Annotation => {
  if (shape.type === "arrow") {
    return resizeArrow({ shape, ...params });
  }
  if (shape.type === "text") {
    return resizeText(shape, params.point);
  }

  return { ...shape, ...resizeBox({ shape, ...params }) };
};

export const resizeBox = ({ shape, handle, point, isConstrained }: ResizeParams<Box>): Box => {
  let left = shape.x;
  let top = shape.y;
  let right = shape.x + shape.width;
  let bottom = shape.y + shape.height;

  if (isConstrained && handle.includes("-")) {
    const fixedX = handle.includes("left") ? right : left;
    const fixedY = handle.includes("top") ? bottom : top;
    const size = Math.max(Math.abs(point.x - fixedX), Math.abs(point.y - fixedY));
    point = { x: fixedX + size * getSign(point.x - fixedX), y: fixedY + size * getSign(point.y - fixedY) };
  }

  if (handle.includes("left")) {
    left = point.x;
  }
  if (handle.includes("right")) {
    right = point.x;
  }
  if (handle.includes("top")) {
    top = point.y;
  }
  if (handle.includes("bottom")) {
    bottom = point.y;
  }

  // the handle may have been dragged past the opposite side
  return {
    x: Math.min(left, right),
    y: Math.min(top, bottom),
    width: Math.abs(right - left),
    height: Math.abs(bottom - top),
  };
};

export const getBounds = (annotation: Annotation): Box => {
  if (annotation.type === "arrow") {
    const { startX, startY, endX, endY } = annotation;
    return {
      x: Math.min(startX, endX),
      y: Math.min(startY, endY),
      width: Math.abs(endX - startX),
      height: Math.abs(endY - startY),
    };
  }

  if (annotation.type === "text") {
    const { x, y, fontSize, text } = annotation;
    return { x, y, width: measureText(text, fontSize), height: fontSize * 1.25 };
  }

  return annotation;
};

// NOTE: the backend draws the same shapes for the pdf, keep these equal to annotation-svg.util.ts and render-image.util.ts

export const getStrokeWidth = (image: Image) => {
  return Math.max(2, image.width / 300);
};

export const getBlurRadius = (image: Image) => {
  return Math.max(8, Math.round(image.width / 100));
};

/** Keeps a narrow crop from being shown taller than the whole image was, in percent of the page width. */
export const getMaxWidthPercent = ({ image, crop }: Pick<ImageEdit, "image" | "crop">) => {
  if (!crop) {
    return 100;
  }

  return Math.min(100, ((crop.width / crop.height) * 100) / (image.width / image.height));
};

export const getArrowPath = ({ startX, startY, endX, endY }: ArrowAnnotation, strokeWidth: number) => {
  const angle = Math.atan2(endY - startY, endX - startX);
  const headLength = strokeWidth * 5;
  const getHeadPoint = (turn: number) =>
    `${endX - headLength * Math.cos(angle + turn)} ${endY - headLength * Math.sin(angle + turn)}`;

  return `M ${startX} ${startY} L ${endX} ${endY} M ${getHeadPoint(Math.PI / 6)} L ${endX} ${endY} L ${getHeadPoint(-Math.PI / 6)}`;
};

/** Places an element on the shown image, in percent so it stays there at every size. */
export const getStyle = ({ x, y, width, height }: Partial<Box> & { x: number; y: number }, area: Box) => {
  return {
    left: `${((x - area.x) / area.width) * 100}%`,
    top: `${((y - area.y) / area.height) * 100}%`,
    width: width === undefined ? undefined : `${(width / area.width) * 100}%`,
    height: height === undefined ? undefined : `${(height / area.height) * 100}%`,
  };
};

export const clamp = (value: number, min: number, max: number) => {
  return Math.max(min, Math.min(max, value));
};

const resizeArrow = ({ shape, handle, point, isConstrained }: ResizeParams<ArrowAnnotation>): ArrowAnnotation => {
  const { startX, startY, endX, endY } = shape;
  const fixedPoint = handle === "start" ? { x: endX, y: endY } : { x: startX, y: startY };
  const { x, y } = isConstrained ? snapToAngle(fixedPoint, point) : point;

  return handle === "start" ? { ...shape, startX: x, startY: y } : { ...shape, endX: x, endY: y };
};

const resizeText = (shape: TextAnnotation, point: Point): TextAnnotation => {
  const { height } = getBounds(shape);
  return { ...shape, fontSize: Math.max(MIN_FONT_SIZE, (shape.fontSize * (point.y - shape.y)) / height) };
};

// to the nearest 45 degrees
const snapToAngle = (from: Point, to: Point): Point => {
  const step = Math.PI / 4;
  const angle = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / step) * step;
  const length = Math.hypot(to.x - from.x, to.y - from.y);

  return { x: from.x + length * Math.cos(angle), y: from.y + length * Math.sin(angle) };
};

const getDistanceToArrow = ({ startX, startY, endX, endY }: ArrowAnnotation, point: Point) => {
  const width = endX - startX;
  const height = endY - startY;
  const lengthSquared = width ** 2 + height ** 2 || 1;
  const progress = clamp(((point.x - startX) * width + (point.y - startY) * height) / lengthSquared, 0, 1);

  return Math.hypot(point.x - startX - progress * width, point.y - startY - progress * height);
};

const getArea = (annotation: Annotation) => {
  const { width, height } = getBounds(annotation);
  return width * height;
};

const getSign = (value: number) => {
  return value < 0 ? -1 : 1;
};

const measureText = (text: string, fontSize: number) => {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) {
    return text.length * fontSize * 0.6;
  }

  context.font = `bold ${fontSize}px Arial, "Liberation Sans", sans-serif`;
  return context.measureText(text).width;
};
