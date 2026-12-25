"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { dataProvider } from "src/providers/data.provider";
import { CreatePdfExportDto, PdfExport } from "src/types/pdf-export.type";

export type PdfExportContextValue = {
  // as they were when they started, the newest first
  pdfExports: PdfExport[];
  startPdfExport: (documentId: string) => Promise<void>;
  removePdfExport: (pdfExportId: string) => void;
};

export const PdfExportContext = createContext<PdfExportContextValue | undefined>(undefined);

/** Remembers the started exports, so they stay visible after leaving their document. */
export const PdfExportProvider = ({ children }: { children: React.ReactNode }) => {
  const [pdfExports, setPdfExports] = useState<PdfExport[]>([]);

  const startPdfExport = useCallback(async (documentId: string) => {
    const pdfExport = await dataProvider.create<PdfExport, CreatePdfExportDto>({
      resource: "pdf-exports",
      variables: { documentId },
    });
    setPdfExports((prev) => [pdfExport, ...prev]);
  }, []);

  const removePdfExport = useCallback((pdfExportId: string) => {
    setPdfExports((prev) => prev.filter((it) => it.id !== pdfExportId));
  }, []);

  const value = useMemo(
    () => ({ pdfExports, startPdfExport, removePdfExport }),
    [pdfExports, startPdfExport, removePdfExport],
  );

  return <PdfExportContext.Provider value={value}>{children}</PdfExportContext.Provider>;
};

export const usePdfExportContext = () => {
  const pdfExportContext = useContext(PdfExportContext);

  if (!pdfExportContext) {
    throw new Error("usePdfExportContext must be used within a PdfExportProvider");
  }

  return pdfExportContext;
};
