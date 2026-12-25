import { queryClient } from "src/clients/query.client";
import { ImageEdit } from "src/types/image-edit.type";
import { getImageEditUrl } from "src/utils/image-edit.util";

// made here, and sent to the server together with the document that uses them
const imageEditsUnsaved = new Map<string, ImageEdit>();

// an image edit never changes, and undo can bring back one that the server does not have
queryClient.setQueryDefaults(["image-edits"], {
  staleTime: Infinity,
  gcTime: Infinity,
});

export const imageEditService = {
  /** Keeps an image edit that the server already has. */
  addSaved: (imageEdit: ImageEdit) => {
    queryClient.setQueryData(["image-edits", "one", imageEdit.id], imageEdit);
  },
  addUnsaved: (imageEdit: ImageEdit) => {
    imageEditsUnsaved.set(imageEdit.id, imageEdit);
    queryClient.setQueryData(["image-edits", "one", imageEdit.id], imageEdit);
  },
  getUnsaved: (markdown: string) => {
    return Array.from(imageEditsUnsaved.values()).filter((it) => markdown.includes(getImageEditUrl(it.id)));
  },
  markSaved: (imageEdits: ImageEdit[]) => {
    imageEdits.forEach((it) => imageEditsUnsaved.delete(it.id));
  },
};
