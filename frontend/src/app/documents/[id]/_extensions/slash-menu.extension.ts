import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { ReactRenderer } from "@tiptap/react";
import { Suggestion, SuggestionProps } from "@tiptap/suggestion";
import { DocumentBlock } from "src/types/document-block.type";
import SlashMenuList, { SlashMenuListProps } from "../_components/slash-menu-list";
import { contentBlocks, headingBlocks } from "../document-block.constants";

const blocks = [...headingBlocks, ...contentBlocks];

/** Opens a menu of blocks when "/" is typed at the start of a line or after a space. */
export const SlashMenu = Extension.create({
  name: "slashMenu",

  addProseMirrorPlugins() {
    return [
      Suggestion<DocumentBlock, DocumentBlock>({
        editor: this.editor,
        pluginKey: new PluginKey("slashMenu"),
        char: "/",
        allow: ({ editor }) => !editor.isActive("codeBlock") && !editor.isActive("code"),
        items: ({ query }) => blocks.filter((it) => it.label.toLowerCase().includes(query.toLowerCase())),
        command: ({ editor, range, props: block }) => {
          editor.chain().focus().deleteRange(range).run();
          block.insert(editor);
        },
        render: renderMenu,
      }),
    ];
  },
});

const renderMenu = () => {
  let menu: ReactRenderer<unknown, SlashMenuListProps>;
  let current: SuggestionProps<DocumentBlock, DocumentBlock>;
  let selectedIndex = 0;
  let unmount: () => void;

  const getProps = () => ({ blocks: current.items, selectedIndex, onSelect: current.command });

  return {
    onStart(props: SuggestionProps<DocumentBlock, DocumentBlock>) {
      current = props;
      selectedIndex = 0;
      menu = new ReactRenderer(SlashMenuList, { editor: props.editor, props: getProps() });
      unmount = props.mount(menu.element);
    },
    onUpdate(props: SuggestionProps<DocumentBlock, DocumentBlock>) {
      current = props;
      selectedIndex = 0;
      menu.updateProps(getProps());
    },
    onKeyDown({ event }: { event: KeyboardEvent }) {
      const { items, command } = current;
      if (items.length === 0) {
        return false;
      }

      if (event.key === "Enter" || event.key === "Tab") {
        command(items[selectedIndex]);
        return true;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return false;
      }

      const step = event.key === "ArrowDown" ? 1 : -1;
      selectedIndex = (selectedIndex + step + items.length) % items.length;
      menu.updateProps(getProps());
      return true;
    },
    onExit() {
      unmount();
      menu.destroy();
    },
  };
};
