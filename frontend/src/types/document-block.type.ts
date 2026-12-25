import { Editor } from "@tiptap/core";
import { LucideIcon } from "lucide-react";

export type DocumentBlock = {
  label: string;
  icon: LucideIcon;
  // the node it creates, to show in the toolbar when the cursor is inside one
  nodeName?: string;
  insert: (editor: Editor) => void;
};
