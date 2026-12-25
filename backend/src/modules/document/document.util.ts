import { Document } from "../../generated/prisma/client.js";
import { getFirstHeadingOfMarkdown } from "../../utils/markdown.util.js";

/** The user's own title, or the first heading as long as there is none. */
export const getShownTitle = ({ title, markdown }: Pick<Document, "title" | "markdown">) => {
  return title ?? (getFirstHeadingOfMarkdown(markdown) || "Untitled");
};
