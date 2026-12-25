import { Equals, IsNumber, IsPositive, IsString, Matches, MaxLength } from "class-validator";

// all positions and sizes are in pixels of the uploaded image, from its top-left corner

const COLOR = /^#[0-9a-f]{6}$/i;

class BoxAnnotationDto {
  @IsString()
  id: string;

  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsPositive()
  width: number;

  @IsPositive()
  height: number;
}

export class RectangleAnnotationDto extends BoxAnnotationDto {
  @Equals("rectangle")
  type: "rectangle";

  @Matches(COLOR)
  color: string;
}

export class EllipseAnnotationDto extends BoxAnnotationDto {
  @Equals("ellipse")
  type: "ellipse";

  @Matches(COLOR)
  color: string;
}

export class BlurAnnotationDto extends BoxAnnotationDto {
  @Equals("blur")
  type: "blur";
}

export class ArrowAnnotationDto {
  @IsString()
  id: string;

  @Equals("arrow")
  type: "arrow";

  @Matches(COLOR)
  color: string;

  @IsNumber()
  startX: number;

  @IsNumber()
  startY: number;

  @IsNumber()
  endX: number;

  @IsNumber()
  endY: number;
}

export class TextAnnotationDto {
  @IsString()
  id: string;

  @Equals("text")
  type: "text";

  @Matches(COLOR)
  color: string;

  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsPositive()
  fontSize: number;

  @IsString()
  @MaxLength(500)
  text: string;
}

export type AnnotationDto =
  RectangleAnnotationDto | EllipseAnnotationDto | BlurAnnotationDto | ArrowAnnotationDto | TextAnnotationDto;
