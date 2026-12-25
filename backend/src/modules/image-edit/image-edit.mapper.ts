import { Image, ImageEdit } from "../../generated/prisma/client.js";
import type { AnnotationDto } from "./dto/annotation.dto.js";
import type { CropDto } from "./dto/crop.dto.js";
import { ImageEditEntity } from "./entities/image-edit.entity.js";

/** Gives the json columns their types, they were validated before they were saved. */
export const mapImageEdit = (imageEdit: ImageEdit & { image: Image }): ImageEditEntity => {
  return {
    ...imageEdit,
    crop: imageEdit.crop as CropDto | null,
    annotations: imageEdit.annotations as unknown as AnnotationDto[],
  };
};
