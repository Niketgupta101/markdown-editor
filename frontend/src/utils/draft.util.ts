import { Draft } from "src/types/draft.type";

const getKey = (documentId: string) => `draft:${documentId}`;

export const readDraft = (documentId: string): Draft | null => {
  try {
    return JSON.parse(localStorage.getItem(getKey(documentId)) ?? "null");
  } catch (error) {
    console.error("Could not read the draft", error);
    return null;
  }
};

export const storeDraft = (documentId: string, draft: Draft) => {
  try {
    localStorage.setItem(getKey(documentId), JSON.stringify(draft));
  } catch (error) {
    // the browser storage is full or blocked, saving to the server still works
    console.error("Could not keep a draft", error);
  }
};

export const removeDraft = (documentId: string) => {
  localStorage.removeItem(getKey(documentId));
};
