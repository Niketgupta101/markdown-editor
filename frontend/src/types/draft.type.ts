import { ImageEdit } from "./image-edit.type";

// work that is not confirmed by the server yet, kept in the browser so a crash or lost connection cannot lose it
export type Draft = {
  markdown: string;
  revision: number;
  imageEdits: ImageEdit[];
};
