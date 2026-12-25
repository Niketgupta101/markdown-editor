import { Injectable, NotFoundException } from "@nestjs/common";
import { getShownTitle } from "../document/document.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { FindAllDocumentVersionsDto } from "./dto/find-all-document-versions.dto.js";

@Injectable()
export class DocumentVersionService {
  constructor(readonly prismaService: PrismaService) {}

  async findOne(documentVersionId: string) {
    const documentVersion = await this.prismaService.documentVersion.findUnique({
      where: {
        id: documentVersionId,
      },
    });

    if (!documentVersion) {
      throw new NotFoundException("This version does not exist");
    }

    return documentVersion;
  }

  async findAll({
    documentId,
    contains,
    orderBy = "createdAt",
    orderDirection = "desc",
    skip,
    take,
  }: FindAllDocumentVersionsDto) {
    const where = { documentId, markdown: { contains } };

    const [total, documentVersions] = await Promise.all([
      this.prismaService.documentVersion.count({ where }),
      this.prismaService.documentVersion.findMany({
        where,
        orderBy: [{ [orderBy]: orderDirection }, { id: "asc" }],
        skip,
        take,
      }),
    ]);

    return {
      items: documentVersions,
      total,
    };
  }

  /** Puts the text and title of a version back into its document. */
  async restore(documentVersionId: string) {
    const documentVersion = await this.findOne(documentVersionId);
    const { documentId, title, markdown } = documentVersion;

    await this.prismaService.$transaction(async (tx) => {
      const documentCurrent = await tx.document.findUniqueOrThrow({
        where: {
          id: documentId,
        },
      });

      // keep the current state, so the restore itself can be reversed
      await tx.documentVersion.create({
        data: {
          documentId,
          title: documentCurrent.title,
          markdown: documentCurrent.markdown,
          lastModifiedAt: documentCurrent.lastModifiedAt,
        },
      });

      await tx.document.update({
        where: {
          id: documentId,
        },
        data: {
          title,
          shownTitle: getShownTitle({ title, markdown }),
          markdown,
          revision: {
            increment: 1,
          },
        },
      });
    });

    return documentVersion;
  }
}
