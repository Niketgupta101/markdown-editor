import { Extension, Editor } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { dataProvider } from "src/providers/data.provider";
import { imageEditService } from "src/services/image-edit.service";
import { noticeService } from "src/services/notice.service";
import { ImageEdit } from "src/types/image-edit.type";
import { getImageEditUrl } from "src/utils/image-edit.util";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

type UploadChange =
  | {
      add: symbol;
      position: number;
    }
  | {
      remove: symbol;
    };
const uploadsKey = new PluginKey<DecorationSet>("imageUploads");

/** Adds images by pasting or dropping them. */
export const ImageUpload = Extension.create({
  name: "imageUpload",
  // before the default paste
  priority: 200,

  addProseMirrorPlugins() {
    const { editor } = this;

    return [
      new Plugin<DecorationSet>({
        key: uploadsKey,

        // a marker shows where each upload will land, and moves along while the user keeps typing
        state: {
          init: () => DecorationSet.empty,
          apply(transaction, markers) {
            const movedMarkers = markers.map(transaction.mapping, transaction.doc);
            const change: UploadChange | undefined = transaction.getMeta(uploadsKey);
            if (!change) {
              return movedMarkers;
            }
            if ("remove" in change) {
              return movedMarkers.remove(findMarkers(movedMarkers, change.remove));
            }

            const marker = Decoration.widget(change.position, createMarker, { id: change.add });
            return movedMarkers.add(transaction.doc, [marker]);
          },
        },

        props: {
          decorations: (state) => uploadsKey.getState(state),

          handlePaste(view, event) {
            const files = getFiles(event.clipboardData);
            // word and excel add a picture of the copied text, but the text is what the user wants
            const hasText = event.clipboardData?.getData("text/plain");
            if (files.length === 0 || hasText) {
              return false;
            }

            uploadImages(editor, files, view.state.selection.to);
            return true;
          },

          handleDrop(view, event) {
            const files = getFiles(event.dataTransfer);
            if (files.length === 0) {
              return false;
            }

            event.preventDefault();
            const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
            uploadImages(editor, files, position ?? view.state.doc.content.size);
            return true;
          },
        },
      }),
    ];
  },
});

/** Lets the user choose images from their computer. */
export const pickImages = (editor: Editor) => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = IMAGE_TYPES.join(",");
  input.multiple = true;
  input.onchange = () => uploadImages(editor, [...(input.files ?? [])], editor.state.selection.to);
  input.click();
};

const uploadImages = async (editor: Editor, files: File[], position: number) => {
  window.addEventListener("beforeunload", warnBeforeLeaving);

  // one after another, so several images keep their order
  for (const file of files) {
    const problem = getFileProblem(file);
    if (problem) {
      noticeService.setMessage(`Could not add ${file.name}. ${problem}`);
      continue;
    }

    const id = Symbol();
    changeUploads(editor, { add: id, position });

    try {
      const imageEdit = await uploadImage(file);
      if (editor.isDestroyed) {
        break;
      }

      const marker = findMarkers(uploadsKey.getState(editor.state), id)[0];
      // the text around it was deleted meanwhile
      if (!marker) {
        continue;
      }

      position = insertImage(editor, imageEdit, marker.from);
    } catch (error) {
      noticeService.showError(`Could not add ${file.name}.`, error);
    } finally {
      if (!editor.isDestroyed) {
        changeUploads(editor, { remove: id });
      }
    }
  }

  window.removeEventListener("beforeunload", warnBeforeLeaving);
};

const getFileProblem = ({ type, size }: File) => {
  if (!IMAGE_TYPES.includes(type)) {
    return "Only PNG, JPEG and WebP images can be added.";
  }

  return size > MAX_IMAGE_BYTES ? "It is larger than 25 MB." : null;
};

const uploadImage = async (file: File) => {
  const variables = new FormData();
  variables.append("file", file);
  const imageEdit = await dataProvider.create<ImageEdit, FormData>({ resource: "image-edits", variables });
  imageEditService.addSaved(imageEdit);

  return imageEdit;
};

/** Puts an image in its own paragraph and returns the position after it. */
const insertImage = (editor: Editor, imageEdit: ImageEdit, position: number) => {
  const image = {
    type: "image",
    attrs: {
      src: getImageEditUrl(imageEdit.id),
    },
  };
  const { parent } = editor.state.doc.resolve(position);
  const isInText = parent.isTextblock && parent.content.size > 0;
  const sizeBefore = editor.state.doc.content.size;

  // inside a text the paragraph is split, in an empty one the image fills it
  editor.commands.insertContentAt(
    position,
    parent.isTextblock && !isInText ? image : { type: "paragraph", content: [image] },
    { updateSelection: false },
  );

  return position + editor.state.doc.content.size - sizeBefore;
};

const changeUploads = (editor: Editor, change: UploadChange) => {
  editor.view.dispatch(editor.state.tr.setMeta(uploadsKey, change));
};

const findMarkers = (markers: DecorationSet | undefined, id: symbol) => {
  return markers?.find(undefined, undefined, (spec) => spec.id === id) ?? [];
};

const createMarker = () => {
  const marker = document.createElement("span");
  marker.dataset.upload = "";
  marker.textContent = "Uploading image…";
  return marker;
};

const getFiles = (transfer: DataTransfer | null) => {
  return [...(transfer?.files ?? [])];
};

const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
  event.preventDefault();
};
