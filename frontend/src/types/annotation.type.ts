// all positions and sizes are in pixels of the original image, from its top-left corner

export type Point = {
  x: number;
  y: number;
};

export type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type BoxAnnotation =
  | ({
      id: string;
      type: "rectangle" | "ellipse";
      color: string;
    } & Box)
  | ({
      id: string;
      type: "blur";
    } & Box);

export type ArrowAnnotation = {
  id: string;
  type: "arrow";
  color: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

export type TextAnnotation = {
  id: string;
  type: "text";
  color: string;
  x: number;
  y: number;
  fontSize: number;
  text: string;
};

export type Annotation = BoxAnnotation | ArrowAnnotation | TextAnnotation;

export type BoxHandle = "top-left" | "top" | "top-right" | "right" | "bottom-right" | "bottom" | "bottom-left" | "left";

export type Handle = BoxHandle | "start" | "end";

export type Tool = "select" | Annotation["type"];
