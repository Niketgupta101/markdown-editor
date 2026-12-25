import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { DocumentService } from "./document.service.js";
import { FindAllDocumentsDto } from "./dto/find-all-documents.dto.js";
import { UpdateDocumentDto } from "./dto/update-document.dto.js";
import { DocumentPageEntity } from "./entities/document-page.entity.js";
import { DocumentEntity } from "./entities/document.entity.js";

@Controller("documents")
export class DocumentController {
  constructor(readonly documentService: DocumentService) {}

  @Post()
  create(): Promise<DocumentEntity> {
    return this.documentService.create();
  }

  @Get(":documentId")
  findOne(@Param("documentId") documentId: string): Promise<DocumentEntity> {
    return this.documentService.findOne(documentId);
  }

  @Get()
  findAll(@Query() findAllDocumentsDto: FindAllDocumentsDto): Promise<DocumentPageEntity> {
    return this.documentService.findAll(findAllDocumentsDto);
  }

  @Patch(":documentId")
  update(
    @Param("documentId") documentId: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
  ): Promise<DocumentEntity> {
    return this.documentService.update(documentId, updateDocumentDto);
  }

  @Delete(":documentId")
  remove(@Param("documentId") documentId: string): Promise<DocumentEntity> {
    return this.documentService.remove(documentId);
  }
}
