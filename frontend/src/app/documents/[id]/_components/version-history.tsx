import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Button from "src/components/button";
import LoadMore from "src/components/load-more";
import { PAGE_SIZE } from "src/constants";
import { dataProvider } from "src/providers/data.provider";
import { noticeService } from "src/services/notice.service";
import { DocumentVersion, FindAllDocumentVersionsDto } from "src/types/document-version.type";
import { Document } from "src/types/document.type";
import { getNextSkip } from "src/utils/page.util";
import { Autosave } from "../_hooks/autosave";
import DocumentPreview from "./document-preview";
import styles from "./version-history.module.css";

export type VersionHistoryProps = {
  documentId: string;
  currentMarkdown: string;
  autosave: Autosave;
  onRestored: (document: Document) => void;
  onClose: () => void;
};

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function VersionHistory({
  documentId,
  currentMarkdown,
  autosave,
  onRestored,
  onClose,
}: VersionHistoryProps) {
  // nothing selected shows the current document
  const [selectedId, setSelectedId] = useState<string>();

  const versionsQuery = useInfiniteQuery({
    queryKey: ["document-versions", "list", documentId],
    queryFn: async ({ pageParam: skip }) => {
      // a save can add a version, so the last changes go first
      await autosave.flush();
      return dataProvider.getList<DocumentVersion, FindAllDocumentVersionsDto>({
        resource: "document-versions",
        params: { documentId, skip, take: PAGE_SIZE },
      });
    },
    initialPageParam: 0,
    getNextPageParam: getNextSkip,
  });
  const versions = versionsQuery.data?.pages.flatMap((it) => it.items);

  const versionQuery = useQuery({
    queryKey: ["document-versions", "one", selectedId],
    queryFn: () => dataProvider.getOne<DocumentVersion>({ resource: "document-versions", id: selectedId! }),
    enabled: selectedId !== undefined,
  });
  const selectedVersion = versionQuery.data;

  const { mutate: restoreVersion, isPending: isRestoring } = useMutation({
    mutationFn: async (versionId: string) => {
      if (!(await autosave.flush())) {
        throw new Error("The last changes could not be saved");
      }

      await dataProvider.create({ resource: `document-versions/${versionId}/restore` });
      return dataProvider.getOne<Document>({ resource: "documents", id: documentId });
    },
    onSuccess: onRestored,
    onError: (error) => noticeService.showError("Could not restore this version.", error),
  });

  return (
    <div className={styles.history}>
      <main className={styles.preview}>
        <div className={styles.bar}>
          {!selectedId && <span>Current version</span>}
          {selectedId && !selectedVersion && (
            <span>{versionQuery.isError ? "This version could not be opened." : "Opening…"}</span>
          )}
          {selectedVersion && (
            <>
              <span>Version from {timeFormat.format(new Date(selectedVersion.lastModifiedAt))}</span>
              <Button disabled={isRestoring} onClick={() => restoreVersion(selectedVersion.id)}>
                Restore this version
              </Button>
            </>
          )}
          <Button variant="secondary" onClick={onClose}>
            Back to editing
          </Button>
        </div>
        {!selectedId && <DocumentPreview markdown={currentMarkdown} />}
        {selectedVersion && <DocumentPreview key={selectedVersion.id} markdown={selectedVersion.markdown} />}
      </main>

      <aside className={styles.panel}>
        <h2>Version history</h2>
        <ul>
          <li>
            <button aria-pressed={!selectedId} onClick={() => setSelectedId(undefined)}>
              Current version
            </button>
          </li>
          {versions?.map(({ id, lastModifiedAt }) => (
            <li key={id}>
              <button aria-pressed={selectedId === id} onClick={() => setSelectedId(id)}>
                {timeFormat.format(new Date(lastModifiedAt))}
              </button>
            </li>
          ))}
        </ul>
        <LoadMore query={versionsQuery} />
        {versions?.length === 0 && <p>Older versions show up here as you edit.</p>}
        {!versions && versionsQuery.isError && <p>The history could not be loaded.</p>}
      </aside>
    </div>
  );
}
