"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Download, LoaderCircle, RotateCw, X } from "lucide-react";
import { useEffect, useRef } from "react";
import IconButton from "src/components/icon-button";
import { API_URL } from "src/constants";
import { usePdfExportContext } from "src/contexts/pdf-export.context";
import { dataProvider } from "src/providers/data.provider";
import { noticeService } from "src/services/notice.service";
import { PdfExport } from "src/types/pdf-export.type";
import { useTimeout } from "usehooks-ts";
import styles from "./pdf-export-tray.module.css";

const CHECK_INTERVAL = 1000;
const CLOSE_DELAY = 8000;

export default function PdfExportTray() {
  const { pdfExports } = usePdfExportContext();

  if (pdfExports.length === 0) {
    return null;
  }

  return (
    <section aria-label="PDF exports" className={styles.tray}>
      <ul>
        {pdfExports.map((pdfExport) => (
          <PdfExportTrayItem key={pdfExport.id} startedExport={pdfExport} />
        ))}
      </ul>
    </section>
  );
}

export type PdfExportTrayItemProps = {
  startedExport: PdfExport;
};

const PdfExportTrayItem = ({ startedExport }: PdfExportTrayItemProps) => {
  const { startPdfExport, removePdfExport } = usePdfExportContext();
  const { id, documentId, title } = startedExport;
  const downloadRef = useRef<HTMLAnchorElement>(null);

  const {
    data: { status, errorMessage },
  } = useQuery({
    queryKey: ["pdf-exports", "one", id],
    queryFn: () => dataProvider.getOne<PdfExport>({ resource: "pdf-exports", id }),
    initialData: startedExport,
    refetchInterval: ({ state }) => (isFinished(state.data) ? false : CHECK_INTERVAL),
  });

  // the user asked for the file already, the link stays in case the browser blocks this
  useEffect(() => {
    if (status === "ready") {
      downloadRef.current?.click();
    }
  }, [status]);

  // a failed export stays until the user has seen it
  useTimeout(() => removePdfExport(id), status === "ready" ? CLOSE_DELAY : null);

  const { mutate: tryAgain, isPending: isStarting } = useMutation({
    mutationFn: () => startPdfExport(documentId),
    onSuccess: () => removePdfExport(id),
    onError: (error) => noticeService.showError("Could not start the export.", error),
  });

  return (
    <li>
      <div className={styles.text}>
        <strong>{title}.pdf</strong>
        {status === "ready" && <span>Downloaded</span>}
        {status === "failed" && <span>{errorMessage}</span>}
        {!isFinished({ status }) && <span>Preparing. You can keep editing.</span>}
      </div>

      {status === "ready" && (
        <a
          ref={downloadRef}
          href={`${API_URL}/pdf-exports/${id}/download`}
          download
          title="Download again"
          aria-label="Download again"
          className={styles.download}
        >
          <Download size={16} />
        </a>
      )}
      {status === "failed" && (
        <button type="button" className={styles.tryAgain} disabled={isStarting} onClick={() => tryAgain()}>
          <RotateCw size={16} /> Try again
        </button>
      )}
      {!isFinished({ status }) && <LoaderCircle size={18} className={styles.spinner} />}

      <IconButton label="Close" onClick={() => removePdfExport(id)}>
        <X size={16} />
      </IconButton>
    </li>
  );
};

const isFinished = (pdfExport?: Pick<PdfExport, "status">) =>
  pdfExport?.status === "ready" || pdfExport?.status === "failed";
