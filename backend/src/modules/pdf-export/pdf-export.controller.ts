import { Body, ConflictException, Controller, Get, Param, Post, StreamableFile } from "@nestjs/common";
import { createReadStream } from "node:fs";
import { CreatePdfExportDto } from "./dto/create-pdf-export.dto.js";
import { PdfExportEntity } from "./entities/pdf-export.entity.js";
import { PdfExportService } from "./pdf-export.service.js";
import { getPdfExportFilePath } from "./pdf-export.util.js";

@Controller("pdf-exports")
export class PdfExportController {
  constructor(readonly pdfExportService: PdfExportService) {}

  @Post()
  create(@Body() createPdfExportDto: CreatePdfExportDto): Promise<PdfExportEntity> {
    return this.pdfExportService.create(createPdfExportDto);
  }

  @Get(":pdfExportId")
  findOne(@Param("pdfExportId") pdfExportId: string): Promise<PdfExportEntity> {
    return this.pdfExportService.findOne(pdfExportId);
  }

  @Get(":pdfExportId/download")
  async download(@Param("pdfExportId") pdfExportId: string) {
    const { title, status } = await this.pdfExportService.findOne(pdfExportId);

    if (status !== "ready") {
      throw new ConflictException("This PDF is not ready yet");
    }

    return new StreamableFile(createReadStream(getPdfExportFilePath(pdfExportId)), {
      type: "application/pdf",
      // the encoded form keeps names in any language intact
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(`${title}.pdf`)}`,
    });
  }
}
