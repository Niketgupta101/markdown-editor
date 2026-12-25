import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APIError } from "src/clients/api.client";
import { dataProvider } from "src/providers/data.provider";
import { imageEditService } from "src/services/image-edit.service";
import { SaveStatus } from "src/types/save-status.type";
import { readDraft } from "src/utils/draft.util";
import { getImageEditUrl } from "src/utils/image-edit.util";
import { Autosave } from "./autosave";

const document = {
  id: "1",
  title: "Guide",
  description: null,
  coverImageUrl: null,
  markdown: "start",
  revision: 1,
  createdAt: "",
  lastModifiedAt: "",
};
let markdown: string;
let server: { markdown: string; revision: number };
let status: SaveStatus;
let autosave: Autosave;
const getOne = vi.spyOn(dataProvider, "getOne");
const update = vi.spyOn(dataProvider, "update");

// behaves like the real save endpoint
const saveOnServer = async ({ variables }: Pick<Parameters<typeof dataProvider.update>[0], "variables">) => {
  const { markdown, revision } = variables as typeof server;
  if (markdown !== server.markdown) {
    if (revision !== server.revision) {
      throw new APIError("Changed", 409);
    }
    server = { markdown, revision: server.revision + 1 };
  }
  return { ...document, ...server };
};

const type = (text: string) => {
  markdown = text;
  autosave.handleChange();
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  localStorage.clear();
  markdown = "start";
  server = { markdown: "start", revision: 1 };
  getOne.mockReset().mockImplementation(async () => ({ ...document, ...server }));
  update.mockReset().mockImplementation(saveOnServer);
  autosave = new Autosave({
    document,
    hasDraft: false,
    onStatusChange: (newStatus) => (status = newStatus),
    onSaved: () => {},
  });
  autosave.open(() => markdown);
});

afterEach(() => vi.useRealTimers());

describe("autosave", () => {
  describe("handleChange()", () => {
    it("should save once after typing stops, and remove the draft", async () => {
      type("a");
      type("ab");
      await vi.advanceTimersByTimeAsync(600);

      expect(server).toEqual({ markdown: "ab", revision: 2 });
      expect(update).toHaveBeenCalledTimes(1);
      expect(status).toBe("saved");
      expect(readDraft("1")).toBeNull();
    });

    it("should save nothing without a real change", async () => {
      type("start");
      await vi.advanceTimersByTimeAsync(600);

      expect(update).not.toHaveBeenCalled();
    });

    it("should keep a draft while the server is unreachable, then save", async () => {
      update.mockRejectedValueOnce(new APIError("offline"));
      type("offline text");
      await vi.advanceTimersByTimeAsync(600);
      expect(status).toBe("retrying");
      expect(readDraft("1")).toMatchObject({ markdown: "offline text", revision: 1 });

      await vi.advanceTimersByTimeAsync(3000);
      expect(server.markdown).toBe("offline text");
      expect(status).toBe("saved");
    });

    it("should not see a save whose answer got lost as a conflict", async () => {
      update.mockImplementationOnce(async (params) => {
        await saveOnServer(params);
        throw new APIError("connection lost");
      });
      type("one");
      await vi.advanceTimersByTimeAsync(600);
      type("one two");
      await vi.advanceTimersByTimeAsync(600);

      expect(server.markdown).toBe("one two");
      expect(status).toBe("saved");
    });

    it("should send new image edits with the document that uses them", async () => {
      const imageEdit = {
        imageId: "image",
        image: { id: "image", mimeType: "image/png", width: 10, height: 10, createdAt: "" },
        crop: null,
        annotations: [],
      };
      imageEditService.addUnsaved({ ...imageEdit, id: "used" });
      imageEditService.addUnsaved({ ...imageEdit, id: "undone" });
      type(`![](${getImageEditUrl("used")})`);
      await vi.advanceTimersByTimeAsync(600);

      expect(update.mock.calls[0][0].variables).toMatchObject({ imageEdits: [{ id: "used" }] });
    });
  });

  describe("flush()", () => {
    it("should save text typed during a save", async () => {
      type("first");
      const saving = autosave.flush();
      type("second");
      await saving;

      expect(server).toEqual({ markdown: "second", revision: 3 });
    });
  });

  describe("overwrite()", () => {
    it("should never overwrite a newer version without asking", async () => {
      server = { markdown: "from another tab", revision: 2 };
      type("mine");
      await vi.advanceTimersByTimeAsync(10_000);
      expect(status).toBe("conflict");
      expect(server.markdown).toBe("from another tab");
      expect(readDraft("1")?.markdown).toBe("mine");

      await autosave.overwrite();
      expect(server.markdown).toBe("mine");
    });
  });
});
