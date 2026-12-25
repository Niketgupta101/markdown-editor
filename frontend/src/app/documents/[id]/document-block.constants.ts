import {
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Image,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Table,
} from "lucide-react";
import { DocumentBlock } from "src/types/document-block.type";
import { pickImages } from "./_extensions/image-upload.extension";

// used by the "/" menu and the toolbar, so both always do the same

export const headingBlocks: DocumentBlock[] = [
  { label: "Heading 1", icon: Heading1, insert: (editor) => editor.chain().focus().setHeading({ level: 1 }).run() },
  { label: "Heading 2", icon: Heading2, insert: (editor) => editor.chain().focus().setHeading({ level: 2 }).run() },
  { label: "Heading 3", icon: Heading3, insert: (editor) => editor.chain().focus().setHeading({ level: 3 }).run() },
];

export const contentBlocks: DocumentBlock[] = [
  {
    label: "Bullet list",
    icon: List,
    nodeName: "bulletList",
    insert: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbered list",
    icon: ListOrdered,
    nodeName: "orderedList",
    insert: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Checklist",
    icon: ListChecks,
    nodeName: "taskList",
    insert: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    label: "Quote",
    icon: Quote,
    nodeName: "blockquote",
    insert: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "Code block",
    icon: Code2,
    nodeName: "codeBlock",
    insert: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    label: "Table",
    icon: Table,
    nodeName: "table",
    insert: (editor) => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  { label: "Divider", icon: Minus, insert: (editor) => editor.chain().focus().setHorizontalRule().run() },
  { label: "Image", icon: Image, insert: pickImages },
];
