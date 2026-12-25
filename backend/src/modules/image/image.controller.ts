import { Controller, Get, Header, Param, StreamableFile } from "@nestjs/common";
import { createReadStream } from "node:fs";
import { ImageService } from "./image.service.js";
import { getImageFilePath } from "./image.util.js";

@Controller("images")
export class ImageController {
  constructor(readonly imageService: ImageService) {}

  @Get(":imageId/download")
  @Header("Cache-Control", "public, max-age=31536000, immutable")
  async download(@Param("imageId") imageId: string) {
    const { mimeType } = await this.imageService.findOne(imageId);

    return new StreamableFile(createReadStream(getImageFilePath(imageId)), { type: mimeType });
  }
}
