import { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Link } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "src/components/button";
import ToolbarButton from "src/components/toolbar-button";
import styles from "./styles.module.css";

export type LinkButtonProps = {
  editor: Editor;
};

export default function LinkButton({ editor }: LinkButtonProps) {
  const currentUrl = useEditorState({
    editor,
    selector: ({ editor }): string => editor.getAttributes("link").href ?? "",
  });
  // the address in the open popup, or null when it is closed
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) {
        return;
      }

      event.preventDefault();
      setUrl(editor.getAttributes("link").href ?? "");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editor]);

  const close = () => {
    setUrl(null);
    editor.commands.focus();
  };

  const saveLink = (event: React.FormEvent) => {
    event.preventDefault();

    const address = url?.trim();
    // "example.com" would otherwise open a page inside this app
    const href = address && !/^([a-z][\w+.-]*:|[/#])/i.test(address) ? `https://${address}` : address;
    const chain = editor.chain().focus().extendMarkRange("link");

    if (!href) {
      chain.unsetLink().run();
    } else if (editor.state.selection.empty && !currentUrl) {
      chain
        .insertContent({
          type: "text",
          text: address,
          marks: [
            {
              type: "link",
              attrs: {
                href,
              },
            },
          ],
        })
        .run();
    } else {
      chain.setLink({ href }).run();
    }

    setUrl(null);
  };

  const handlePopupKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      close();
    }
  };

  return (
    <>
      <ToolbarButton
        label="Link (⌘K)"
        aria-pressed={currentUrl !== ""}
        onClick={() => (url === null ? setUrl(currentUrl) : close())}
      >
        <Link size={18} />
      </ToolbarButton>

      {url !== null && (
        <form className={styles.linkPopup} onSubmit={saveLink} onKeyDown={handlePopupKeyDown}>
          <input
            autoFocus
            aria-label="Link address"
            placeholder="Paste a link"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
          <Button type="submit">Save</Button>
          {currentUrl && (
            <>
              <a href={currentUrl} target="_blank" rel="noreferrer">
                Open
              </a>
              <Button
                variant="secondary"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  setUrl(null);
                }}
              >
                Remove
              </Button>
            </>
          )}
        </form>
      )}
    </>
  );
}
