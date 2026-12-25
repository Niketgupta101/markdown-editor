import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsObject, IsOptional, IsUUID, ValidateNested } from "class-validator";
import {
  ArrowAnnotationDto,
  BlurAnnotationDto,
  EllipseAnnotationDto,
  RectangleAnnotationDto,
  TextAnnotationDto,
  type AnnotationDto,
} from "./annotation.dto.js";
import { CropDto } from "./crop.dto.js";

export class CreateImageEditDto {
  @IsUUID()
  id: string;

  @IsUUID()
  imageId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CropDto)
  crop: CropDto | null;

  // an unknown type is checked as a rectangle, which rejects it
  @IsArray()
  @ArrayMaxSize(500)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => RectangleAnnotationDto, {
    keepDiscriminatorProperty: true,
    discriminator: {
      property: "type",
      subTypes: [
        { name: "rectangle", value: RectangleAnnotationDto },
        { name: "ellipse", value: EllipseAnnotationDto },
        { name: "blur", value: BlurAnnotationDto },
        { name: "arrow", value: ArrowAnnotationDto },
        { name: "text", value: TextAnnotationDto },
      ],
    },
  })
  annotations: AnnotationDto[];
}
