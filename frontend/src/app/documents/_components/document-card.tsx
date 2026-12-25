import Link from "next/link";
import { Document } from "src/types/document.type";
import styles from "./document-card.module.css";
import DocumentCover from "./document-cover";
import DocumentDeleteButton from "./document-delete-button";
import TimeAgo from "./time-ago";

export type DocumentCardProps = {
  document: Document;
};

export default function DocumentCard({ document }: DocumentCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        <DocumentCover document={document} iconSize={40} />
      </div>
      <div className={styles.text}>
        <h2>
          {/* the link covers the whole card */}
          <Link href={`/documents/${document.id}`}>{document.title}</Link>
        </h2>
        <p>{document.description ?? "Nothing written yet."}</p>
        <footer>
          <span>
            Edited <TimeAgo dateTime={document.lastModifiedAt} />
          </span>
          <DocumentDeleteButton document={document} />
        </footer>
      </div>
    </article>
  );
}
