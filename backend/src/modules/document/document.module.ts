import { Module } from "@nestjs/common";
import { ImageEditModule } from "../image-edit/image-edit.module.js";
import { DocumentController } from "./document.controller.js";
import { DocumentService } from "./document.service.js";

@Module({
  imports: [ImageEditModule],
  controllers: [DocumentController],
  providers: [DocumentService],
  exports: [DocumentService],
})
export class DocumentModule {}
