import { escapeHtml } from "../../utils/html.util.js";
import type { AnnotationDto, ArrowAnnotationDto } from "./dto/annotation.dto.js";
import type { ImageSize } from "./types/image-size.type.js";

// NOTE: this draws the same shapes as the frontend in annotated-image.tsx, change both together

export const getAnnotationsSvg = (annotations: AnnotationDto[], { width, height }: ImageSize) => {
  const strokeWidth = Math.max(2, width / 300);
  const shapes = annotations.map((annotation) => getShape(annotation, strokeWidth)).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shapes}</svg>`;
};

const getShape = (annotation: AnnotationDto, strokeWidth: number) => {
  if (annotation.type === "blur") {
    return "";
  }

  if (annotation.type === "rectangle") {
    const { x, y, width, height, color } = annotation;
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`;
  }

  if (annotation.type === "ellipse") {
    const { x, y, width, height, color } = annotation;
    return `<ellipse cx="${x + width / 2}" cy="${y + height / 2}" rx="${width / 2}" ry="${height / 2}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`;
  }

  if (annotation.type === "arrow") {
    return `<path d="${getArrowPath(annotation, strokeWidth)}" fill="none" stroke="${annotation.color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  // y is the top of the text, svg wants its baseline
  const { x, y, fontSize, color, text } = annotation;
  return `<text x="${x}" y="${y + fontSize}" font-family="Arial, Liberation Sans, sans-serif" font-weight="bold" font-size="${fontSize}" fill="${color}" stroke="#ffffff" stroke-width="${fontSize / 6}" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${escapeHtml(text)}</text>`;
};

const getArrowPath = ({ startX, startY, endX, endY }: ArrowAnnotationDto, strokeWidth: number) => {
  const angle = Math.atan2(endY - startY, endX - startX);
  const headLength = strokeWidth * 5;
  const getHeadPoint = (turn: number) =>
    `${endX - headLength * Math.cos(angle + turn)} ${endY - headLength * Math.sin(angle + turn)}`;

  return `M ${startX} ${startY} L ${endX} ${endY} M ${getHeadPoint(Math.PI / 6)} L ${endX} ${endY} L ${getHeadPoint(-Math.PI / 6)}`;
};
