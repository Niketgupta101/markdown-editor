import { PageOf } from "src/types/page-of.type";

/** How many entries to skip to get the next page, or nothing when all of them are loaded. */
export const getNextSkip = (lastPage: PageOf<unknown>, pages: PageOf<unknown>[]) => {
  const loadedCount = pages.reduce((count, page) => count + page.items.length, 0);

  // an empty page means that some were deleted meanwhile
  return lastPage.items.length > 0 && loadedCount < lastPage.total ? loadedCount : undefined;
};
