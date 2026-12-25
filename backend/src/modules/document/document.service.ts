import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { isVersionDue } from "../document-version/document-version.util.js";
import { ImageEditService } from "../image-edit/image-edit.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { mapDocument } from "./document.mapper.js";
import { getShownTitle } from "./document.util.js";
import { FindAllDocumentsDto } from "./dto/find-all-documents.dto.js";
import { UpdateDocumentDto } from "./dto/update-document.dto.js";

@Injectable()
export class DocumentService {
  constructor(
    readonly prismaService: PrismaService,
    readonly imageEditService: ImageEditService,
  ) {}

  async create() {
    const document = await this.prismaService.document.create({
      data: {
        markdown: "",
      },
    });

    return mapDocument(document);
  }

  async findOne(documentId: string) {
    const document = await this.prismaService.document.findUnique({
      where: {
        id: documentId,
      },
    });

    if (!document) {
      throw new NotFoundException("This document does not exist or was deleted");
    }

    return mapDocument(document);
  }

  async findAll({ contains, orderBy = "lastModifiedAt", orderDirection = "desc", skip, take }: FindAllDocumentsDto) {
    const where = { shownTitle: { contains } };

    const [total, documents] = await Promise.all([
      this.prismaService.document.count({ where }),
      this.prismaService.document.findMany({
        where,
        // the id decides between equal ones, so no document is on two pages
        orderBy: [{ [orderBy === "title" ? "shownTitle" : orderBy]: orderDirection }, { id: "asc" }],
        skip,
        take,
      }),
    ]);

    return {
      items: documents.map(mapDocument),
      total,
    };
  }

  async update(documentId: string, { title, markdown, revision, isOverwriting, imageEdits = [] }: UpdateDocumentDto) {
    const documentUpdated = await this.prismaService.$transaction(async (tx) => {
      const documentCurrent = await tx.document.findUnique({
        where: {
          id: documentId,
        },
      });

      if (!documentCurrent) {
        throw new NotFoundException("This document does not exist or was deleted");
      }

      // the same text can be sent again, when it was saved before but the answer got lost
      const isMarkdownChanged = markdown !== undefined && markdown !== documentCurrent.markdown;

      if (title === undefined && !isMarkdownChanged) {
        return documentCurrent;
      }

      if (isMarkdownChanged) {
        if (documentCurrent.revision !== revision) {
          throw new ConflictException("This document was changed somewhere else");
        }

        const documentVersionLast = await tx.documentVersion.findFirst({
          where: {
            documentId,
          },
          orderBy: {
            createdAt: "desc",
          },
        });

        // work from somewhere else is always kept before it is replaced, the user's own work only from time to time
        if (isOverwriting || isVersionDue({ document: documentCurrent, documentVersionLast, now: new Date() })) {
          await tx.documentVersion.create({
            data: {
              documentId,
              title: documentCurrent.title,
              markdown: documentCurrent.markdown,
              lastModifiedAt: documentCurrent.lastModifiedAt,
            },
          });
        }

        await this.imageEditService.createMany(tx, imageEdits);
      }

      const titleNew = title === undefined ? documentCurrent.title : title?.trim() || null;

      return tx.document.update({
        where: {
          id: documentId,
        },
        data: {
          title: titleNew,
          shownTitle: getShownTitle({ title: titleNew, markdown: markdown ?? documentCurrent.markdown }),
          ...(isMarkdownChanged && {
            markdown,
            revision: {
              increment: 1,
            },
          }),
        },
      });
    });

    return mapDocument(documentUpdated);
  }

  async remove(documentId: string) {
    const document = await this.findOne(documentId);

    await this.prismaService.document.delete({
      where: {
        id: documentId,
      },
    });

    return document;
  }
}
