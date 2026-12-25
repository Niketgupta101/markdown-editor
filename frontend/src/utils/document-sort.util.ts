import { DocumentSort } from "src/types/document-sort.type";

export const DEFAULT_SORT: DocumentSort = { orderBy: "lastModifiedAt", orderDirection: "desc" };

/** A second click on a column reverses it. A new column starts with A to Z, or the newest first. */
export const getNextSort = (sort: DocumentSort, orderBy: DocumentSort["orderBy"]): DocumentSort => {
  if (sort.orderBy === orderBy) {
    return { orderBy, orderDirection: sort.orderDirection === "asc" ? "desc" : "asc" };
  }

  return { orderBy, orderDirection: orderBy === "title" ? "asc" : "desc" };
};
