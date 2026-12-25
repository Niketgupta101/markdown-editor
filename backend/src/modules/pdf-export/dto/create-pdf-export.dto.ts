import { IsUUID } from "class-validator";

export class CreatePdfExportDto {
  @IsUUID()
  documentId: string;
}
