import { Document } from "../../generated/prisma/client.js";
import { getFirstImageUrlOfMarkdown, getFirstParagraphOfMarkdown } from "../../utils/markdown.util.js";
import { DocumentEntity } from "./entities/document.entity.js";

export const mapDocument = ({ shownTitle, ...document }: Document): DocumentEntity => {
  return {
    ...document,
    title: shownTitle,
    description: getFirstParagraphOfMarkdown(document.markdown),
    coverImageUrl: getFirstImageUrlOfMarkdown(document.markdown),
  };
};
