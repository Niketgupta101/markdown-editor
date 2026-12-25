import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { IMAGES_FOLDER } from "../../app.constants.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { IMAGE_FORMATS, MAX_IMAGE_PIXELS } from "./image.constants.js";
import { getImageFilePath } from "./image.util.js";

@Injectable()
export class ImageService {
  constructor(readonly prismaService: PrismaService) {}

  /** Stores an uploaded image, which is never changed afterwards. */
  async create(uploadedImage: Buffer) {
    const { format, width, height } = await this._readMetadata(uploadedImage);
    const imageId = randomUUID();

    await mkdir(IMAGES_FOLDER, { recursive: true });
    await writeFile(getImageFilePath(imageId), uploadedImage);

    return this.prismaService.image.create({
      data: {
        id: imageId,
        mimeType: `image/${format}`,
        width,
        height,
      },
    });
  }

  async findOne(imageId: string) {
    const image = await this.prismaService.image.findUnique({
      where: {
        id: imageId,
      },
    });

    if (!image) {
      throw new NotFoundException("This image does not exist");
    }

    return image;
  }

  async _readMetadata(uploadedImage: Buffer) {
    const metadata = await sharp(uploadedImage)
      .metadata()
      .catch(() => null);

    if (!metadata || !IMAGE_FORMATS.includes(metadata.format)) {
      throw new BadRequestException("Only PNG, JPEG and WebP images can be added");
    }

    // NOTE: photos can be stored sideways, these are the dimensions after turning them upright
    const { width, height } = metadata.autoOrient;

    // NOTE: memory depends on pixels, not file size, so this is checked before decoding
    if (width * height > MAX_IMAGE_PIXELS) {
      throw new BadRequestException("This image is larger than 50 megapixels");
    }

    return { format: metadata.format, width, height };
  }
}
