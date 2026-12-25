import type { Image } from "../../../generated/prisma/client.js";
import type { AnnotationDto } from "../dto/annotation.dto.js";
import type { CropDto } from "../dto/crop.dto.js";

export type RenderImageParams = {
  uploadedImage: Buffer;
  image: Pick<Image, "mimeType" | "width" | "height">;
  crop: CropDto | null;
  annotations: AnnotationDto[];
};
