import { useMutation } from "@tanstack/react-query";
import Button from "src/components/button";
import styles from "src/components/dialog/styles.module.css";
import { noticeService } from "src/services/notice.service";

export type ConflictDialogProps = {
  onKeepMine: () => Promise<unknown>;
  onLoadOther: () => Promise<unknown>;
};

export default function ConflictDialog({ onKeepMine, onLoadOther }: ConflictDialogProps) {
  const { mutate: resolveConflict, isPending } = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onError: (error) => noticeService.showError("That did not work.", error),
  });

  return (
    <dialog
      className={styles.dialog}
      ref={(dialog) => dialog?.showModal()}
      // the user has to choose, so escape does not close it
      onCancel={(event) => event.preventDefault()}
    >
      <h2>This document was changed somewhere else</h2>
      <p>
        You also have changes here that are not saved yet. If you keep yours, the other version stays in the history. If
        you load the other version, your unsaved changes are discarded.
      </p>
      <div className={styles.actions}>
        <Button variant="secondary" disabled={isPending} onClick={() => resolveConflict(onLoadOther)}>
          Load the other version
        </Button>
        <Button disabled={isPending} onClick={() => resolveConflict(onKeepMine)}>
          Keep mine
        </Button>
      </div>
    </dialog>
  );
}
