import type { Document, DocumentVersion } from "../../../generated/prisma/client.js";

export type IsVersionDueParams = {
  document: Pick<Document, "markdown" | "createdAt" | "lastModifiedAt">;
  documentVersionLast: Pick<DocumentVersion, "createdAt"> | null;
  now: Date;
};
