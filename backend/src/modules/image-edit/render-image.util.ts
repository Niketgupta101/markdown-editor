import sharp, { type OverlayOptions } from "sharp";
import { getAnnotationsSvg } from "./annotation-svg.util.js";
import type { BlurAnnotationDto } from "./dto/annotation.dto.js";
import type { CropDto } from "./dto/crop.dto.js";
import type { ImageSize } from "./types/image-size.type.js";
import type { RenderImageParams } from "./types/render-image-params.type.js";

// sharp enough for a full page, and keeps the memory needed for a pdf predictable
const MAX_SIDE = 4000;

export const renderImage = async ({ uploadedImage, image, crop, annotations }: RenderImageParams) => {
  const isTooLarge = Math.max(image.width, image.height) > MAX_SIDE;

  if (!crop && annotations.length === 0 && !isTooLarge) {
    return { content: uploadedImage, mimeType: image.mimeType };
  }

  // blurs go below the shapes, like in the editor
  const layers: OverlayOptions[] = [];
  for (const annotation of annotations) {
    if (annotation.type === "blur") {
      layers.push(...(await getBlurLayers(uploadedImage, image, annotation)));
    }
  }
  layers.push({ input: Buffer.from(getAnnotationsSvg(annotations, image)) });

  // NOTE: sharp crops before it draws, so drawing needs its own pass
  const annotatedImage = await sharp(uploadedImage, { autoOrient: true })
    .composite(layers)
    .png({ compressionLevel: 1 })
    .toBuffer();

  const area = crop ?? { x: 0, y: 0, width: image.width, height: image.height };
  const content = await sharp(annotatedImage)
    .extract({ left: area.x, top: area.y, width: area.width, height: area.height })
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();

  return { content, mimeType: "image/png" };
};

/** Keeps a narrow crop from being shown taller than the whole image was, in percent of the page width. */
// NOTE: keep equal to the frontend, so the pdf looks like the editor
export const getMaxWidthPercent = (image: ImageSize, crop: CropDto | null) => {
  if (!crop) {
    return 100;
  }

  return Math.min(100, ((crop.width / crop.height) * 100) / (image.width / image.height));
};

/** Returns the blurred part of the image, or nothing when the blur is completely outside of it. */
const getBlurLayers = async (uploadedImage: Buffer, image: ImageSize, blur: BlurAnnotationDto) => {
  const left = Math.max(0, Math.floor(blur.x));
  const top = Math.max(0, Math.floor(blur.y));
  const width = Math.min(image.width, Math.ceil(blur.x + blur.width)) - left;
  const height = Math.min(image.height, Math.ceil(blur.y + blur.height)) - top;

  if (width <= 0 || height <= 0) {
    return [];
  }

  // NOTE: a blur alone can be partly reversed. shrinking first throws the details away for good
  const blockSize = getBlurRadius(image.width);
  const shrunkArea = await sharp(uploadedImage, { autoOrient: true })
    .extract({ left, top, width, height })
    .resize({ width: Math.ceil(width / blockSize), height: Math.ceil(height / blockSize), fit: "fill" })
    .png()
    .toBuffer();
  const blurredArea = await sharp(shrunkArea).resize({ width, height, fit: "fill", kernel: "cubic" }).png().toBuffer();

  return [{ input: blurredArea, left, top }];
};

// NOTE: keep equal to the frontend, so the pdf looks like the editor
const getBlurRadius = (imageWidth: number) => {
  return Math.max(8, Math.round(imageWidth / 100));
};
