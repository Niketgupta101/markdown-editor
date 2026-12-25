import { EditorContent, useEditor } from "@tiptap/react";
import { useCallback, useState } from "react";
import { dataProvider } from "src/providers/data.provider";
import { imageEditService } from "src/services/image-edit.service";
import { Document } from "src/types/document.type";
import { readDraft, removeDraft } from "src/utils/draft.util";
import { documentExtensions } from "../_extensions/document-extensions";
import { useAutosave } from "../_hooks/use-autosave.hook";
import ConflictDialog from "./conflict-dialog";
import styles from "./document-editor.module.css";
import DocumentHeader from "./document-header";
import TableTools from "./table-tools";
import Toolbar from "./toolbar";
import VersionHistory from "./version-history";

export type DocumentEditorProps = {
  document: Document;
};

export default function DocumentEditor({ document: loadedDocument }: DocumentEditorProps) {
  // the version the editor was opened with. another one, such as a restored version, starts a fresh editor
  const [{ document, openCount }, setOpened] = useState({ document: loadedDocument, openCount: 0 });
  const replaceDocument = useCallback(
    (newDocument: Document) => setOpened(({ openCount }) => ({ document: newDocument, openCount: openCount + 1 })),
    [],
  );

  return <OpenDocument key={openCount} document={document} onReplace={replaceDocument} />;
}

export type OpenDocumentProps = {
  document: Document;
  onReplace: (document: Document) => void;
};

const OpenDocument = ({ document, onReplace }: OpenDocumentProps) => {
  const [draft] = useState(() => openDraft(document));
  // a draft based on an older revision must be noticed as a conflict
  const [baseDocument] = useState(() => (draft ? { ...document, revision: draft.revision } : document));
  const [title, setTitle] = useState(document.title);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const editor = useEditor({
    extensions: documentExtensions,
    content: draft?.markdown ?? document.markdown,
    contentType: "markdown",
    immediatelyRender: true,
    editorProps: {
      attributes: {
        class: styles.content,
        "aria-label": "Document",
      },
    },
  });

  const { status, autosave } = useAutosave({
    editor,
    document: baseDocument,
    hasDraft: draft !== null,
    onSaved: (savedDocument) => setTitle(savedDocument.title),
    onNewerDocument: onReplace,
  });

  const loadOtherVersion = async () => {
    const otherDocument = await dataProvider.getOne<Document>({ resource: "documents", id: document.id });
    autosave.discardChanges();
    onReplace(otherDocument);
  };

  return (
    <>
      <DocumentHeader
        document={{ ...document, title }}
        status={status}
        autosave={autosave}
        isHistoryOpen={isHistoryOpen}
        onRename={setTitle}
        onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
      />

      {/* stays mounted below an open history, so its undo steps are kept */}
      <div hidden={isHistoryOpen}>
        <Toolbar editor={editor} />
        <main className={styles.page}>
          <EditorContent editor={editor} />
          <TableTools editor={editor} />
        </main>
      </div>

      {isHistoryOpen && (
        <VersionHistory
          documentId={document.id}
          currentMarkdown={editor.getMarkdown()}
          autosave={autosave}
          onRestored={onReplace}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}
      {status === "conflict" && (
        <ConflictDialog onKeepMine={() => autosave.overwrite()} onLoadOther={loadOtherVersion} />
      )}
    </>
  );
};

// work from an earlier visit that never reached the server
const openDraft = (document: Document) => {
  const draft = readDraft(document.id);
  if (!draft) {
    return null;
  }

  if (draft.markdown === document.markdown) {
    removeDraft(document.id);
    return null;
  }

  draft.imageEdits.forEach(imageEditService.addUnsaved);
  return draft;
};
