import { useId } from "react";
import { Annotation, Box } from "src/types/annotation.type";
import { Image } from "src/types/image.type";
import { getArrowPath, getBlurRadius, getStrokeWidth } from "src/utils/annotation.util";
import styles from "./styles.module.css";

export type AnnotatedImageProps = {
  image: Image;
  annotations: Annotation[];
  // the part of the image that is shown
  area: Box;
  alt: string;
};

/** Draws the original image with everything on top of it, in the coordinates of the original. */
export default function AnnotatedImage({ image, annotations, area, alt }: AnnotatedImageProps) {
  const strokeWidth = getStrokeWidth(image);

  return (
    <svg
      role="img"
      aria-label={alt || "Image"}
      viewBox={`${area.x} ${area.y} ${area.width} ${area.height}`}
      className={styles.picture}
    >
      <image href={getOriginalUrl(image)} width={image.width} height={image.height} />
      {annotations.map(
        (annotation) => annotation.type === "blur" && <Blur key={annotation.id} image={image} area={annotation} />,
      )}
      {annotations.map((annotation) => (
        <Shape key={annotation.id} annotation={annotation} strokeWidth={strokeWidth} />
      ))}
    </svg>
  );
}

export type BlurProps = {
  image: Image;
  area: Box;
};

const Blur = ({ image, area }: BlurProps) => {
  const id = useId();
  const radius = getBlurRadius(image);
  // the filter reads some pixels around the area, otherwise its edges would show the sharp image
  const margin = radius * 3;

  return (
    <>
      <clipPath id={`${id}-area`}>
        <rect x={area.x} y={area.y} width={area.width} height={area.height} />
      </clipPath>
      <filter
        id={`${id}-blur`}
        filterUnits="userSpaceOnUse"
        x={area.x - margin}
        y={area.y - margin}
        width={area.width + 2 * margin}
        height={area.height + 2 * margin}
      >
        <feGaussianBlur stdDeviation={radius} />
      </filter>
      <g clipPath={`url(#${id}-area)`}>
        <image href={getOriginalUrl(image)} width={image.width} height={image.height} filter={`url(#${id}-blur)`} />
      </g>
    </>
  );
};

export type ShapeProps = {
  annotation: Annotation;
  strokeWidth: number;
};

// NOTE: the backend draws the same shapes for the pdf in annotation-svg.util.ts, change both together
const Shape = ({ annotation, strokeWidth }: ShapeProps) => {
  if (annotation.type === "blur") {
    return null;
  }

  if (annotation.type === "text") {
    const { x, y, fontSize, color, text } = annotation;
    return (
      <text
        x={x}
        // y is the top of the text, svg wants its baseline
        y={y + fontSize}
        fontFamily="Arial, Liberation Sans, sans-serif"
        fontWeight="bold"
        fontSize={fontSize}
        fill={color}
        stroke="#ffffff"
        strokeWidth={fontSize / 6}
        strokeLinejoin="round"
        paintOrder="stroke"
        xmlSpace="preserve"
      >
        {text}
      </text>
    );
  }

  const line = { fill: "none", stroke: annotation.color, strokeWidth } as const;

  if (annotation.type === "arrow") {
    return <path d={getArrowPath(annotation, strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...line} />;
  }

  const { x, y, width, height } = annotation;
  if (annotation.type === "rectangle") {
    return <rect x={x} y={y} width={width} height={height} {...line} />;
  }

  return <ellipse cx={x + width / 2} cy={y + height / 2} rx={width / 2} ry={height / 2} {...line} />;
};

const getOriginalUrl = (image: Image) => {
  return `/api/images/${image.id}/download`;
};
