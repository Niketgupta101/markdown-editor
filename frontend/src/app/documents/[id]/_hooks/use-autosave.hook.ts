import { useQueryClient } from "@tanstack/react-query";
import { Editor } from "@tiptap/core";
import { useEffect, useState } from "react";
import { dataProvider } from "src/providers/data.provider";
import { Document } from "src/types/document.type";
import { SaveStatus } from "src/types/save-status.type";
import { Autosave } from "./autosave";

type UseAutosaveOptions = {
  editor: Editor;
  document: Document;
  // the editor was opened with a draft that the server does not have yet
  hasDraft: boolean;
  onSaved: (document: Document) => void;
  onNewerDocument: (document: Document) => void;
};

export const useAutosave = ({ editor, document, hasDraft, onSaved, onNewerDocument }: UseAutosaveOptions) => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [channel] = useState(() => new BroadcastChannel("document-saved"));
  const [autosave] = useState(
    () =>
      new Autosave({
        document,
        hasDraft,
        onStatusChange: setStatus,
        onSaved: (savedDocument) => {
          onSaved(savedDocument);
          channel.postMessage(document.id);
        },
      }),
  );

  useEffect(() => {
    // tiptap adds an empty last line on the first click, which is not an edit
    autosave.open(() => editor.getMarkdown().trim());
    editor.on("update", autosave.handleChange);
    return () => {
      editor.off("update", autosave.handleChange);
      // the document list shows the title and time of the last save
      autosave.close().then(() => queryClient.invalidateQueries({ queryKey: ["documents", "list"] }));
    };
  }, [autosave, editor, queryClient]);

  // a newer save from another tab replaces this one, unless there is unsaved work here
  useEffect(() => {
    const loadNewerDocument = async () => {
      if (autosave.hasChanges || autosave.running || autosave.status !== "saved") {
        return;
      }

      try {
        const currentDocument = await dataProvider.getOne<Document>({ resource: "documents", id: document.id });
        if (currentDocument.revision > autosave.revision && !autosave.hasChanges) {
          onNewerDocument(currentDocument);
        }
      } catch (error) {
        // checked again on the next focus, and a save would find a conflict
        console.error("Could not check for a newer version", error);
      }
    };

    const handleMessage = ({ data: documentId }: MessageEvent) => {
      if (documentId === document.id) {
        loadNewerDocument();
      }
    };

    window.addEventListener("focus", loadNewerDocument);
    channel.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("focus", loadNewerDocument);
      channel.removeEventListener("message", handleMessage);
    };
  }, [autosave, channel, document.id, onNewerDocument]);

  useEffect(() => {
    const handlePageHide = () => autosave.flush({ isLeaving: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "s" || !(event.metaKey || event.ctrlKey)) {
        return;
      }

      event.preventDefault();
      autosave.flush();
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [autosave]);

  return { status, autosave };
};
