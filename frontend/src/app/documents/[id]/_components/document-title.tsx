import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { dataProvider } from "src/providers/data.provider";
import { noticeService } from "src/services/notice.service";
import { Document, UpdateDocumentDto } from "src/types/document.type";
import styles from "./document-header.module.css";

export type DocumentTitleProps = {
  document: Document;
  onRename: (title: string) => void;
};

export default function DocumentTitle({ document, onRename }: DocumentTitleProps) {
  // only set while the user is changing it
  const [newTitle, setNewTitle] = useState<string | null>(null);

  const { mutate: renameDocument } = useMutation({
    // an empty title comes back as the first heading
    mutationFn: (title: string) =>
      dataProvider.update<Document, UpdateDocumentDto>({
        resource: "documents",
        id: document.id,
        variables: { title },
      }),
    onSuccess: ({ title }) => {
      onRename(title);
      setNewTitle(null);
    },
    onError: (error) => noticeService.showError("Could not rename.", error),
  });

  const handleBlur = () => {
    if (newTitle === null || newTitle === document.title) {
      setNewTitle(null);
    } else {
      renameDocument(newTitle);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      setNewTitle(null);
    }
  };

  return (
    <input
      className={styles.title}
      aria-label="Document title"
      title="Rename"
      maxLength={200}
      value={newTitle ?? document.title}
      onChange={(event) => setNewTitle(event.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
}
