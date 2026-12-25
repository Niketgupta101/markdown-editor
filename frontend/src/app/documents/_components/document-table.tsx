import { ArrowDown, ArrowUp } from "lucide-react";
import Link from "next/link";
import { DocumentSort } from "src/types/document-sort.type";
import { Document } from "src/types/document.type";
import { getNextSort } from "src/utils/document-sort.util";
import DocumentCover from "./document-cover";
import DocumentDeleteButton from "./document-delete-button";
import styles from "./document-table.module.css";
import TimeAgo from "./time-ago";

export type DocumentTableProps = {
  documents: Document[];
  sort: DocumentSort;
  onSort: (sort: DocumentSort) => void;
};

export default function DocumentTable({ documents, sort, onSort }: DocumentTableProps) {
  const headerProps = { sort, onSort };

  return (
    <div className={styles.frame}>
      <table className={styles.table}>
        <thead>
          <tr>
            <SortableHeader orderBy="title" label="Name" className={styles.name} {...headerProps} />
            <SortableHeader orderBy="lastModifiedAt" label="Last edited" className={styles.time} {...headerProps} />
            <SortableHeader orderBy="createdAt" label="Created" className={styles.time} {...headerProps} />
            <th className={styles.delete} aria-label="Delete" />
          </tr>
        </thead>
        <tbody>
          {documents.map((document) => (
            <tr key={document.id}>
              <td className={styles.name}>
                <div>
                  <span className={styles.cover}>
                    <DocumentCover document={document} iconSize={20} />
                  </span>
                  {/* the link covers the whole row */}
                  <Link href={`/documents/${document.id}`}>{document.title}</Link>
                </div>
              </td>
              <td className={styles.time}>
                <TimeAgo dateTime={document.lastModifiedAt} />
              </td>
              <td className={styles.time}>
                <TimeAgo dateTime={document.createdAt} />
              </td>
              <td className={styles.delete}>
                <DocumentDeleteButton document={document} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type SortableHeaderProps = Omit<DocumentTableProps, "documents"> & {
  orderBy: DocumentSort["orderBy"];
  label: string;
  className: string;
};

const SortableHeader = ({ orderBy, label, className, sort, onSort }: SortableHeaderProps) => {
  const isSorted = sort.orderBy === orderBy;
  const isAscending = sort.orderDirection === "asc";
  const Arrow = isAscending ? ArrowUp : ArrowDown;

  return (
    <th className={className} aria-sort={isSorted ? (isAscending ? "ascending" : "descending") : undefined}>
      <button type="button" onClick={() => onSort(getNextSort(sort, orderBy))}>
        {label} {isSorted && <Arrow size={14} />}
      </button>
    </th>
  );
};
