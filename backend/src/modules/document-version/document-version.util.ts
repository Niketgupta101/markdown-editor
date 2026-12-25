import type { IsVersionDueParams } from "./types/is-version-due-params.type.js";

const MINUTE = 60 * 1000;

/** Decides if a document is copied to its history before a save replaces it. */
export const isVersionDue = ({ document, documentVersionLast, now }: IsVersionDueParams) => {
  if (!document.markdown) {
    return false;
  }

  const lastCopiedAt = documentVersionLast?.createdAt ?? document.createdAt;
  const wasIdle = now.getTime() - document.lastModifiedAt.getTime() > 2 * MINUTE;
  const isLastCopyOld = now.getTime() - lastCopiedAt.getTime() > 5 * MINUTE;

  return wasIdle || isLastCopyOld;
};
