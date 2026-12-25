import { PDF_EXPORTS_FOLDER } from "../../app.constants.js";

export const getPdfExportFilePath = (pdfExportId: string) => {
  return `${PDF_EXPORTS_FOLDER}/${pdfExportId}.pdf`;
};
