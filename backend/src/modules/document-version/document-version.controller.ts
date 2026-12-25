import { Controller, Get, Param, Post, Query } from "@nestjs/common";
import { DocumentVersionService } from "./document-version.service.js";
import { FindAllDocumentVersionsDto } from "./dto/find-all-document-versions.dto.js";
import { DocumentVersionPageEntity } from "./entities/document-version-page.entity.js";
import { DocumentVersionEntity } from "./entities/document-version.entity.js";

@Controller("document-versions")
export class DocumentVersionController {
  constructor(readonly documentVersionService: DocumentVersionService) {}

  @Get(":documentVersionId")
  findOne(@Param("documentVersionId") documentVersionId: string): Promise<DocumentVersionEntity> {
    return this.documentVersionService.findOne(documentVersionId);
  }

  @Get()
  findAll(@Query() findAllDocumentVersionsDto: FindAllDocumentVersionsDto): Promise<DocumentVersionPageEntity> {
    return this.documentVersionService.findAll(findAllDocumentVersionsDto);
  }

  @Post(":documentVersionId/restore")
  restore(@Param("documentVersionId") documentVersionId: string): Promise<DocumentVersionEntity> {
    return this.documentVersionService.restore(documentVersionId);
  }
}
