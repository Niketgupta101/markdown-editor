import { Extension } from "@tiptap/core";
import { NodeSelection, Plugin, EditorState } from "@tiptap/pm/state";

/** Lets the user drag an image to another place in the document. */
export const ImageDrag = Extension.create({
  name: "imageDrag",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handleDOMEvents: {
            // moves the paragraph around the image, so it lands between two blocks and never inside a sentence
            dragstart(view) {
              const { selection, doc, tr } = view.state;
              const isImage = selection instanceof NodeSelection && selection.node.type.name === "image";
              if (!isImage || selection.$from.parent.childCount > 1) {
                return;
              }

              view.dispatch(tr.setSelection(NodeSelection.create(doc, selection.$from.before())));
            },
            dragend(view) {
              const transaction = selectImageInParagraph(view.state);
              if (transaction) {
                view.dispatch(transaction);
              }
            },
          },
        },

        appendTransaction(transactions, _, state) {
          const isDropped = transactions.some((transaction) => transaction.getMeta("uiEvent") === "drop");
          return isDropped ? selectImageInParagraph(state) : null;
        },
      }),
    ];
  },
});

/** After dragging, the image is selected again instead of the paragraph around it. */
const selectImageInParagraph = ({ selection, doc, tr }: EditorState) => {
  const isParagraph = selection instanceof NodeSelection && selection.node.firstChild?.type.name === "image";
  return isParagraph ? tr.setSelection(NodeSelection.create(doc, selection.from + 1)) : null;
};
