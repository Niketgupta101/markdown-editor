export class DocumentEntity {
  id: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  markdown: string;
  revision: number;
  createdAt: Date;
  lastModifiedAt: Date;
}
