export type PdfExport = {
  id: string;
  documentId: string;
  title: string;
  markdown: string;
  status: "waiting" | "running" | "ready" | "failed";
  errorMessage: string | null;
  createdAt: string;
  finishedAt: string | null;
};

export type CreatePdfExportDto = {
  documentId: string;
};
