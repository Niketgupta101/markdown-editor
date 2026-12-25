import { Module } from "@nestjs/common";
import { DocumentVersionModule } from "./modules/document-version/document-version.module.js";
import { DocumentModule } from "./modules/document/document.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { ImageEditModule } from "./modules/image-edit/image-edit.module.js";
import { ImageModule } from "./modules/image/image.module.js";
import { PdfExportModule } from "./modules/pdf-export/pdf-export.module.js";
import { PrismaModule } from "./modules/prisma/prisma.module.js";

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    DocumentModule,
    DocumentVersionModule,
    ImageModule,
    ImageEditModule,
    PdfExportModule,
  ],
})
export class AppModule {}
