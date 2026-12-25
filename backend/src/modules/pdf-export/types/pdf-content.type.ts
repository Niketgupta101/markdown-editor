import type { PdfExport } from "../../../generated/prisma/client.js";

export type PdfContent = Pick<PdfExport, "title" | "markdown">;
