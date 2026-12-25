import { Module } from "@nestjs/common";
import { DocumentModule } from "../document/document.module.js";
import { ImageEditModule } from "../image-edit/image-edit.module.js";
import { PdfExportController } from "./pdf-export.controller.js";
import { PdfExportService } from "./pdf-export.service.js";

@Module({
  imports: [DocumentModule, ImageEditModule],
  controllers: [PdfExportController],
  providers: [PdfExportService],
})
export class PdfExportModule {}
