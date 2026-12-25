export type DocumentVersion = {
  id: string;
  documentId: string;
  title: string | null;
  markdown: string;
  lastModifiedAt: string;
  createdAt: string;
};

export type FindAllDocumentVersionsDto = {
  documentId?: string;
  // searches the text
  contains?: string;
  orderBy?: "lastModifiedAt" | "createdAt";
  orderDirection?: "asc" | "desc";
  skip?: number;
  take?: number;
};
