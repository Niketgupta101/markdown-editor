export class DocumentVersionEntity {
  id: string;
  documentId: string;
  title: string | null;
  markdown: string;
  lastModifiedAt: Date;
  createdAt: Date;
}
