import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";

export class FindAllDocumentsDto {
  // searches the title
  @IsOptional()
  @IsString()
  contains?: string;

  @IsOptional()
  @IsIn(["title", "lastModifiedAt", "createdAt"])
  orderBy?: "title" | "lastModifiedAt" | "createdAt";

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
