import Image from "@tiptap/extension-image";
import { ReactNodeViewRenderer } from "@tiptap/react";
import ImageNode from "../_components/image-editor/image-node";

/** An image that can be edited in place. It sits inside a paragraph, as in markdown. */
export const DocumentImage = Image.extend({
  draggable: false,

  addNodeView() {
    return ReactNodeViewRenderer(ImageNode, {
      as: "span",
      // the image handles its own mouse and keyboard events, but files can be dropped on it
      stopEvent: ({ event }) => !event.type.startsWith("drag") && event.type !== "drop",
    });
  },
}).configure({ inline: true });
