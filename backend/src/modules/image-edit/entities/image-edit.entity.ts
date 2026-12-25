import { ImageEntity } from "../../image/entities/image.entity.js";
import type { AnnotationDto } from "../dto/annotation.dto.js";
import { CropDto } from "../dto/crop.dto.js";

export class ImageEditEntity {
  id: string;
  imageId: string;
  image: ImageEntity;
  crop: CropDto | null;
  annotations: AnnotationDto[];
  createdAt: Date;
}
