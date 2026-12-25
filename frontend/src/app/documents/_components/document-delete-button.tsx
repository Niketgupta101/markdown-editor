import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useRef } from "react";
import Button from "src/components/button";
import styles from "src/components/dialog/styles.module.css";
import IconButton from "src/components/icon-button";
import { dataProvider } from "src/providers/data.provider";
import { noticeService } from "src/services/notice.service";
import { Document } from "src/types/document.type";

export type DocumentDeleteButtonProps = {
  document: Document;
};

export default function DocumentDeleteButton({ document }: DocumentDeleteButtonProps) {
  const queryClient = useQueryClient();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { mutate: deleteDocument } = useMutation({
    mutationFn: () => dataProvider.deleteOne({ resource: "documents", id: document.id }),
    onMutate: () => dialogRef.current?.close(),
    onError: (error) => {
      // another tab may have deleted it already, which is what the user wants
      if (error.statusCode !== 404) {
        noticeService.showError("Could not delete the document.", error);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["documents", "list"] }),
  });

  return (
    <>
      <IconButton label={`Delete ${document.title}`} onClick={() => dialogRef.current?.showModal()}>
        <Trash2 size={16} />
      </IconButton>

      <dialog ref={dialogRef} className={styles.dialog}>
        <h2>Delete this document?</h2>
        <p>“{document.title}” will be deleted permanently.</p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => deleteDocument()}>
            Delete
          </Button>
        </div>
      </dialog>
    </>
  );
}
