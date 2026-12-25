import { Injectable, NotFoundException } from "@nestjs/common";
import { readFile } from "node:fs/promises";
import { Prisma } from "../../generated/prisma/client.js";
import { ImageService } from "../image/image.service.js";
import { getImageFilePath } from "../image/image.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateImageEditDto } from "./dto/create-image-edit.dto.js";
import { ImageEditEntity } from "./entities/image-edit.entity.js";
import { mapImageEdit } from "./image-edit.mapper.js";
import { getMaxWidthPercent, renderImage } from "./render-image.util.js";

@Injectable()
export class ImageEditService {
  constructor(
    readonly prismaService: PrismaService,
    readonly imageService: ImageService,
  ) {}

  /** Stores an uploaded image with its first edit, which has no crop or annotations. */
  async create(uploadedImage: Buffer) {
    const image = await this.imageService.create(uploadedImage);

    const imageEdit = await this.prismaService.imageEdit.create({
      data: {
        imageId: image.id,
        annotations: [],
      },
      include: {
        image: true,
      },
    });

    return mapImageEdit(imageEdit);
  }

  /** Stores the edits made in a document, together with its text. */
  async createMany(tx: Prisma.TransactionClient, createImageEditDtos: CreateImageEditDto[]) {
    const imageEdits: ImageEditEntity[] = [];

    for (const { id, imageId, crop, annotations } of createImageEditDtos) {
      // an edit that exists already was sent before, by a save whose answer got lost
      const imageEdit = await tx.imageEdit.upsert({
        where: {
          id,
        },
        create: {
          id,
          imageId,
          crop: crop ? { ...crop } : Prisma.DbNull,
          annotations: annotations.map((annotation) => ({ ...annotation })),
        },
        update: {},
        include: {
          image: true,
        },
      });

      imageEdits.push(mapImageEdit(imageEdit));
    }

    return imageEdits;
  }

  async findOne(imageEditId: string) {
    const imageEdit = await this.prismaService.imageEdit.findUnique({
      where: {
        id: imageEditId,
      },
      include: {
        image: true,
      },
    });

    if (!imageEdit) {
      throw new NotFoundException("This image does not exist");
    }

    return mapImageEdit(imageEdit);
  }

  /** Returns the finished image, without the hidden pixels under a blur or outside the crop. */
  async render(imageEditId: string) {
    const { image, crop, annotations } = await this.findOne(imageEditId);
    const uploadedImage = await readFile(getImageFilePath(image.id));

    const renderedImage = await renderImage({ uploadedImage, image, crop, annotations });

    return { ...renderedImage, maxWidthPercent: getMaxWidthPercent(image, crop) };
  }
}
