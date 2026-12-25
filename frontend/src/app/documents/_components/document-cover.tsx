import { FileText } from "lucide-react";
import { Document } from "src/types/document.type";
import styles from "./document-cover.module.css";

export type DocumentCoverProps = {
  document: Document;
  iconSize: number;
};

/** The first image of a document, or an icon. Fills the element around it. */
export default function DocumentCover({ document, iconSize }: DocumentCoverProps) {
  if (!document.coverImageUrl) {
    return (
      <span className={styles.cover}>
        <FileText size={iconSize} strokeWidth={1.25} />
      </span>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element -- served by our backend, next.js has nothing to optimise
  return <img src={document.coverImageUrl} alt="" loading="lazy" className={styles.cover} />;
}
