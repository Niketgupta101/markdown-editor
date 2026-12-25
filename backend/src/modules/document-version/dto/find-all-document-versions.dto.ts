import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";

export class FindAllDocumentVersionsDto {
  @IsOptional()
  @IsString()
  documentId?: string;

  // searches the text
  @IsOptional()
  @IsString()
  contains?: string;

  @IsOptional()
  @IsIn(["lastModifiedAt", "createdAt"])
  orderBy?: "lastModifiedAt" | "createdAt";

  @IsOptional()
  @IsIn(["asc", "desc"])
  orderDirection?: "asc" | "desc";

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  skip?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  take?: number;
}
