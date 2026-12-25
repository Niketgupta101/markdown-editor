import { Injectable, Logger, NotFoundException, OnApplicationBootstrap } from "@nestjs/common";
import { mkdir, writeFile } from "node:fs/promises";
import PQueue from "p-queue";
import { GOTENBERG_URL, PDF_EXPORTS_FOLDER } from "../../app.constants.js";
import { Prisma } from "../../generated/prisma/client.js";
import { DocumentService } from "../document/document.service.js";
import { ImageEditService } from "../image-edit/image-edit.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreatePdfExportDto } from "./dto/create-pdf-export.dto.js";
import { FONT_FILES } from "./pdf-fonts.util.js";
import { getPdfExportFilePath } from "./pdf-export.util.js";
import { getImageFileName, renderPdfHtml } from "./pdf-html.util.js";
import type { PdfContent } from "./types/pdf-content.type.js";

const MAX_ATTEMPTS = 2;

@Injectable()
export class PdfExportService implements OnApplicationBootstrap {
  readonly logger = new Logger(PdfExportService.name);

  // more at once is slower, two already use the cpu fully
  readonly queue = new PQueue({ concurrency: 2 });

  constructor(
    readonly prismaService: PrismaService,
    readonly documentService: DocumentService,
    readonly imageEditService: ImageEditService,
  ) {}

  async onApplicationBootstrap() {
    // continue the exports that a restart interrupted
    const pdfExportsUnfinished = await this.prismaService.pdfExport.findMany({
      where: {
        status: {
          in: ["waiting", "running"],
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    for (const { id } of pdfExportsUnfinished) {
      this._addToQueue(id);
    }
  }

  async create({ documentId }: CreatePdfExportDto) {
    const { title, markdown } = await this.documentService.findOne(documentId);

    const pdfExport = await this.prismaService.pdfExport.create({
      data: {
        documentId,
        title,
        markdown,
      },
    });

    this._addToQueue(pdfExport.id);

    return pdfExport;
  }

  async findOne(pdfExportId: string) {
    const pdfExport = await this.prismaService.pdfExport.findUnique({
      where: {
        id: pdfExportId,
      },
    });

    if (!pdfExport) {
      throw new NotFoundException("This export does not exist");
    }

    return pdfExport;
  }

  _addToQueue(pdfExportId: string) {
    this.queue
      .add(() => this._run(pdfExportId))
      .catch((error) => this.logger.error(`Export ${pdfExportId} stopped`, error));
  }

  async _run(pdfExportId: string) {
    const pdfExport = await this.prismaService.pdfExport.findUnique({
      where: {
        id: pdfExportId,
      },
    });

    // the document was deleted while its export was waiting
    if (!pdfExport) {
      return;
    }

    await this._update(pdfExportId, { status: "running" });

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const pdf = await this._makePdf(pdfExport);
        await mkdir(PDF_EXPORTS_FOLDER, { recursive: true });
        await writeFile(getPdfExportFilePath(pdfExportId), pdf);

        return await this._update(pdfExportId, { status: "ready", finishedAt: new Date() });
      } catch (error) {
        this.logger.error(`Export ${pdfExportId} failed, attempt ${attempt} of ${MAX_ATTEMPTS}`, error);
      }
    }

    await this._update(pdfExportId, {
      status: "failed",
      errorMessage: "The PDF could not be created. Please try again.",
      finishedAt: new Date(),
    });
  }

  async _makePdf({ title, markdown }: PdfContent) {
    const { html, imageEditIds } = renderPdfHtml({ title, markdown });
    let sizedHtml = html;

    const form = new FormData();
    // the page size and margins come from the css, the default is us letter
    form.append("preferCssPageSize", "true");
    form.append("printBackground", "true");

    for (const { name, content } of FONT_FILES) {
      form.append("files", new Blob([content], { type: "font/woff2" }), name);
    }

    // one at a time, so memory does not grow with the number of images
    for (const imageEditId of imageEditIds) {
      const { content, mimeType, maxWidthPercent } = await this.imageEditService.render(imageEditId);
      const fileName = getImageFileName(imageEditId);
      form.append("files", new Blob([new Uint8Array(content)], { type: mimeType }), fileName);
      sizedHtml = sizedHtml.replaceAll(`src="${fileName}"`, `src="${fileName}" style="max-width: ${maxWidthPercent}%"`);
    }

    form.append("files", new Blob([sizedHtml], { type: "text/html" }), "index.html");

    const response = await fetch(`${GOTENBERG_URL}/forms/chromium/convert/html`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(90_000),
    });

    if (!response.ok) {
      throw new Error(`Gotenberg answered ${response.status}: ${await response.text()}`);
    }

    return Buffer.from(await response.arrayBuffer());
  }

  // updateMany does not fail when the document and its exports were deleted meanwhile
  async _update(pdfExportId: string, data: Prisma.PdfExportUpdateManyMutationInput) {
    await this.prismaService.pdfExport.updateMany({
      where: {
        id: pdfExportId,
      },
      data,
    });
  }
}
