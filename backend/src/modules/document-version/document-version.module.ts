import { Module } from "@nestjs/common";
import { DocumentVersionController } from "./document-version.controller.js";
import { DocumentVersionService } from "./document-version.service.js";

@Module({
  controllers: [DocumentVersionController],
  providers: [DocumentVersionService],
})
export class DocumentVersionModule {}
