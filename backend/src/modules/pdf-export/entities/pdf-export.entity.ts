import { PdfExportStatus } from "../../../generated/prisma/client.js";

export class PdfExportEntity {
  id: string;
  documentId: string;
  title: string;
  markdown: string;
  status: PdfExportStatus;
  errorMessage: string | null;
  createdAt: Date;
  finishedAt: Date | null;
}
