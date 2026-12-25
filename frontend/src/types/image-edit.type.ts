import { Annotation, Box } from "./annotation.type";
import { Image } from "./image.type";

export type ImageEdit = {
  id: string;
  imageId: string;
  image: Image;
  crop: Box | null;
  annotations: Annotation[];
};

export type CreateImageEditDto = Pick<ImageEdit, "id" | "imageId" | "crop" | "annotations">;
