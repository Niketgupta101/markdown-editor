import { APIError } from "src/clients/api.client";
import { dataProvider } from "src/providers/data.provider";
import { imageEditService } from "src/services/image-edit.service";
import { Document, UpdateDocumentDto } from "src/types/document.type";
import { SaveStatus } from "src/types/save-status.type";
import { removeDraft, storeDraft } from "src/utils/draft.util";

const SAVE_DELAY = 500;
const RETRY_DELAY = 3000;

type AutosaveOptions = {
  document: Document;
  // the editor was opened with a draft that the server does not have yet
  hasDraft: boolean;
  onStatusChange: (status: SaveStatus) => void;
  onSaved: (document: Document) => void;
};

/** Saves a document shortly after each change, one request at a time. */
export class Autosave {
  static logTag = "[Autosave]";

  status: SaveStatus = "saved";
  hasChanges: boolean;
  revision: number;

  // compared with the editor's own output, because it formats markdown slightly different than the loaded text
  savedMarkdown?: string;
  sentMarkdown?: string;
  getMarkdown = () => "";
  timer?: ReturnType<typeof setTimeout>;
  running?: Promise<boolean>;
  isOverwriting = false;
  isClosed = false;

  constructor(readonly options: AutosaveOptions) {
    this.revision = options.document.revision;
    this.hasChanges = options.hasDraft;
    if (options.hasDraft) {
      this.savedMarkdown = options.document.markdown;
    }
  }

  handleChange = () => {
    this.hasChanges = true;
    this._schedule(SAVE_DELAY);
  };

  /** Saves everything now. Returns false when that was not possible. */
  flush({ isLeaving = false } = {}): Promise<boolean> {
    clearTimeout(this.timer);
    if (isLeaving) {
      this._storeDraft();
    }

    this.running ??= this._saveChanges(isLeaving).finally(() => (this.running = undefined));
    return this.running;
  }

  /** The user decided to replace the other version, which the server keeps in the history. */
  async overwrite() {
    const document = await dataProvider.getOne<Document>({ resource: "documents", id: this.options.document.id });
    this.revision = document.revision;
    this.hasChanges = true;
    this.isOverwriting = true;
    this._setStatus("saving");

    return this.flush();
  }

  discardChanges() {
    this.hasChanges = false;
    removeDraft(this.options.document.id);
  }

  // NOTE: tiptap can replace its editor right after the first render, so this is called again with the new one
  open(getMarkdown: () => string) {
    this.getMarkdown = getMarkdown;
    this.savedMarkdown ??= getMarkdown();
    this.isClosed = false;
    if (this.hasChanges) {
      this._schedule(SAVE_DELAY);
    }
  }

  close() {
    this.isClosed = true;
    return this.flush();
  }

  async _saveChanges(isLeaving: boolean) {
    // changes made during a save are saved by the next round
    while (this.hasChanges) {
      if (this.status === "conflict" || this.status === "deleted") {
        this._storeDraft();
        return false;
      }

      const markdown = this.getMarkdown();
      this.hasChanges = false;
      if (markdown === this.savedMarkdown) {
        break;
      }

      this._setStatus("saving");
      this._storeDraft(markdown);

      try {
        await this._send(markdown, isLeaving);
      } catch (error) {
        this.hasChanges = true;
        this._handleError(error);
        return false;
      }
    }

    removeDraft(this.options.document.id);
    this._setStatus("saved");
    return true;
  }

  async _send(markdown: string, keepalive: boolean) {
    const resource = "documents";
    const { id } = this.options.document;
    const imageEdits = imageEditService.getUnsaved(markdown);
    const variables = {
      markdown,
      revision: this.revision,
      isOverwriting: this.isOverwriting,
      imageEdits: imageEdits.map((it) => ({
        id: it.id,
        imageId: it.imageId,
        crop: it.crop,
        annotations: it.annotations,
      })),
    };

    let document: Document;
    try {
      document = await dataProvider.update<Document, UpdateDocumentDto>({ resource, id, variables, keepalive });
    } catch (error) {
      if (!(error instanceof APIError && error.statusCode === 409)) {
        throw error;
      }

      // the newer version can be our own previous save, when its answer got lost
      const currentDocument = await dataProvider.getOne<Document>({ resource, id });
      if (currentDocument.markdown !== this.sentMarkdown) {
        throw error;
      }

      variables.revision = currentDocument.revision;
      document = await dataProvider.update<Document, UpdateDocumentDto>({ resource, id, variables });
    } finally {
      this.sentMarkdown = markdown;
    }

    this.revision = document.revision;
    this.savedMarkdown = markdown;
    this.isOverwriting = false;
    imageEditService.markSaved(imageEdits);
    this.options.onSaved(document);
  }

  _handleError(error: unknown) {
    console.error(Autosave.logTag, "Could not save the document", error);

    if (error instanceof APIError && error.statusCode === 409) {
      return this._setStatus("conflict");
    }
    if (error instanceof APIError && error.statusCode === 404) {
      return this._setStatus("deleted");
    }

    this._setStatus("retrying");
    this._schedule(RETRY_DELAY);
  }

  _schedule(delay: number) {
    clearTimeout(this.timer);
    if (!this.isClosed) {
      this.timer = setTimeout(() => this.flush(), delay);
    }
  }

  _storeDraft(markdown = this.getMarkdown()) {
    if (markdown === this.savedMarkdown) {
      return;
    }

    storeDraft(this.options.document.id, {
      markdown,
      revision: this.revision,
      imageEdits: imageEditService.getUnsaved(markdown),
    });
  }

  _setStatus(status: SaveStatus) {
    this.status = status;
    this.options.onStatusChange(status);
  }
}
