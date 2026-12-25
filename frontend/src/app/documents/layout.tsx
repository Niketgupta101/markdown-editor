import Notice from "src/components/notice";
import { PdfExportProvider } from "src/contexts/pdf-export.context";
import PdfExportTray from "./_components/pdf-export-tray";

// the exports and notices stay visible while moving between documents
export default function DocumentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <PdfExportProvider>
      {children}
      <PdfExportTray />
      <Notice />
    </PdfExportProvider>
  );
}
