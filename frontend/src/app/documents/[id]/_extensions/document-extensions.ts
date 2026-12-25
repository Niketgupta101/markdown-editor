import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import { DocumentCodeBlock } from "./document-code-block.extension";
import { DocumentImage } from "./document-image.extension";
import { DocumentMarkdown, DocumentParagraph } from "./document-markdown.extension";
import { ImageDrag } from "./image-drag.extension";
import { ImageUpload } from "./image-upload.extension";
import { PasteMarkdown } from "./paste-markdown.extension";
import { SlashMenu } from "./slash-menu.extension";

export const documentExtensions = [
  StarterKit.configure({
    // markdown has no underline
    underline: false,
    paragraph: false,
    codeBlock: false,
    link: {
      openOnClick: false,
      defaultProtocol: "https",
    },
    dropcursor: {
      color: "var(--color-primary)",
      width: 2,
    },
  }),
  DocumentMarkdown,
  DocumentParagraph,
  DocumentCodeBlock,
  TableKit,
  TaskList,
  TaskItem.configure({ nested: true }),
  DocumentImage,
  ImageUpload,
  ImageDrag,
  PasteMarkdown,
  SlashMenu,
  Placeholder.configure({ placeholder: "Write, or type / to add a block" }),
];
