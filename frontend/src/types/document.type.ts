import { CreateImageEditDto } from "./image-edit.type";

export type Document = {
  id: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  markdown: string;
  revision: number;
  createdAt: string;
  lastModifiedAt: string;
};

export type FindAllDocumentsDto = {
  // searches the title
  contains?: string;
  orderBy?: "title" | "lastModifiedAt" | "createdAt";
  orderDirection?: "asc" | "desc";
  skip?: number;
  take?: number;
};

export type UpdateDocumentDto = {
  title?: string;
  // the fields below belong together, they save the text
  markdown?: string;
  // the one the user was editing
  revision?: number;
  isOverwriting?: boolean;
  // new ones the markdown points to
  imageEdits?: CreateImageEditDto[];
};

export type DocumentView = "cards" | "list";
