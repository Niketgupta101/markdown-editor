import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { CreateImageEditDto } from "../../image-edit/dto/create-image-edit.dto.js";

const hasMarkdown = ({ markdown }: UpdateDocumentDto) => markdown !== undefined;

export class UpdateDocumentDto {
  // an empty title goes back to showing the first heading
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string | null;

  // the fields below belong together, they save the text

  @ValidateIf(hasMarkdown)
  @IsString()
  markdown?: string;

  // the revision the user was editing
  @ValidateIf(hasMarkdown)
  @IsInt()
  revision?: number;

  // the user chose to replace a version from somewhere else, so that one has to stay in the history
  @ValidateIf(hasMarkdown)
  @IsBoolean()
  isOverwriting?: boolean;

  // new image edits the markdown points to
  @ValidateIf(hasMarkdown)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateImageEditDto)
  imageEdits?: CreateImageEditDto[];
}
