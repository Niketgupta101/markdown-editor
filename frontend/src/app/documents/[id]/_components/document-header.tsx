import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Button from "src/components/button";
import { Document } from "src/types/document.type";
import { SaveStatus } from "src/types/save-status.type";
import { Autosave } from "../_hooks/autosave";
import styles from "./document-header.module.css";
import DocumentTitle from "./document-title";
import PdfExportButton from "./pdf-export-button";

const STATUS_TEXTS: Record<SaveStatus, string> = {
  saved: "Saved",
  saving: "Saving…",
  retrying: "Not saved, trying again…",
  conflict: "Not saved",
  deleted: "Not saved. This document was deleted, copy your text to keep it.",
};

export type DocumentHeaderProps = {
  document: Document;
  status: SaveStatus;
  autosave: Autosave;
  isHistoryOpen: boolean;
  onRename: (title: string) => void;
  onToggleHistory: () => void;
};

export default function DocumentHeader({
  document,
  status,
  autosave,
  isHistoryOpen,
  onRename,
  onToggleHistory,
}: DocumentHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href="/documents" className={styles.back} title="All documents" aria-label="All documents">
        <ArrowLeft size={18} />
      </Link>
      <DocumentTitle document={document} onRename={onRename} />
      <span role="status" className={styles.status}>
        {STATUS_TEXTS[status]}
      </span>

      <Button variant="quiet" aria-pressed={isHistoryOpen} onClick={onToggleHistory}>
        History
      </Button>
      <PdfExportButton documentId={document.id} autosave={autosave} />
    </header>
  );
}
