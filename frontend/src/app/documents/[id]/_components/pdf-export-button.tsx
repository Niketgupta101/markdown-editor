import { useMutation } from "@tanstack/react-query";
import Button from "src/components/button";
import { usePdfExportContext } from "src/contexts/pdf-export.context";
import { noticeService } from "src/services/notice.service";
import { Autosave } from "../_hooks/autosave";

export type PdfExportButtonProps = {
  documentId: string;
  autosave: Autosave;
};

export default function PdfExportButton({ documentId, autosave }: PdfExportButtonProps) {
  const { startPdfExport } = usePdfExportContext();

  const { mutate: exportPdf, isPending: isStarting } = useMutation({
    mutationFn: async () => {
      // the pdf is made from the saved document, so it has to include the last change
      if (await autosave.flush()) {
        await startPdfExport(documentId);
      } else {
        noticeService.setMessage("Your last changes are not saved yet, so the PDF would miss them. Please try again.");
      }
    },
    onError: (error) => noticeService.showError("Could not start the export.", error),
  });

  return (
    <Button disabled={isStarting} onClick={() => exportPdf()}>
      Export PDF
    </Button>
  );
}
