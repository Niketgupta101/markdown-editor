import {
  BadRequestException,
  Controller,
  Get,
  Header,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { MAX_IMAGE_BYTES } from "../image/image.constants.js";
import { ImageEditEntity } from "./entities/image-edit.entity.js";
import { ImageEditService } from "./image-edit.service.js";

const fileInterceptor = FileInterceptor("file", {
  limits: {
    fileSize: MAX_IMAGE_BYTES,
  },
});

@Controller("image-edits")
export class ImageEditController {
  constructor(readonly imageEditService: ImageEditService) {}

  @Post()
  @UseInterceptors(fileInterceptor)
  create(@UploadedFile() file?: Express.Multer.File): Promise<ImageEditEntity> {
    if (!file) {
      throw new BadRequestException("No image was sent");
    }

    return this.imageEditService.create(file.buffer);
  }

  @Get(":imageEditId")
  findOne(@Param("imageEditId") imageEditId: string): Promise<ImageEditEntity> {
    return this.imageEditService.findOne(imageEditId);
  }

  // NOTE: this address is part of every saved markdown, so it cannot change. there it also works in other markdown apps
  @Get(":imageEditId/image")
  @Header("Cache-Control", "public, max-age=31536000, immutable")
  async download(@Param("imageEditId") imageEditId: string) {
    const { content, mimeType } = await this.imageEditService.render(imageEditId);

    return new StreamableFile(content, { type: mimeType });
  }
}
