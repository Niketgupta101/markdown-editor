import { Module } from "@nestjs/common";
import { ImageModule } from "../image/image.module.js";
import { ImageEditController } from "./image-edit.controller.js";
import { ImageEditService } from "./image-edit.service.js";

@Module({
  imports: [ImageModule],
  controllers: [ImageEditController],
  providers: [ImageEditService],
  exports: [ImageEditService],
})
export class ImageEditModule {}
