import { useQuery } from "@tanstack/react-query";
import { closeHistory } from "@tiptap/pm/history";
import { NodeViewWrapper, NodeViewProps } from "@tiptap/react";
import Button from "src/components/button";
import { dataProvider } from "src/providers/data.provider";
import { imageEditService } from "src/services/image-edit.service";
import { Annotation, Box } from "src/types/annotation.type";
import { ImageEdit } from "src/types/image-edit.type";
import { getMaxWidthPercent } from "src/utils/annotation.util";
import { getImageEditId, getImageEditUrl } from "src/utils/image-edit.util";
import ImageEditor from ".";
import AnnotatedImage from "./annotated-image";
import styles from "./styles.module.css";

export default function ImageNode(props: NodeViewProps) {
  const { src, alt } = props.node.attrs;
  const imageEditId = getImageEditId(src ?? "");

  return (
    <NodeViewWrapper as="span" className={styles.node} contentEditable={false}>
      {imageEditId ? (
        <UploadedImage {...props} imageEditId={imageEditId} />
      ) : (
        // an image from another website, which can be shown but not edited
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? ""} className={styles.externalImage} />
      )}
    </NodeViewWrapper>
  );
}

const UploadedImage = ({ imageEditId, editor, node, selected, getPos }: NodeViewProps & { imageEditId: string }) => {
  const {
    data: imageEdit,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["image-edits", "one", imageEditId],
    queryFn: () => dataProvider.getOne<ImageEdit>({ resource: "image-edits", id: imageEditId }),
  });
  const alt = node.attrs.alt ?? "";

  if (!imageEdit) {
    return (
      <span className={styles.message}>
        {isError ? "This image could not be loaded." : "Loading image…"}
        {isError && (
          <Button variant="secondary" onClick={() => refetch()}>
            Try again
          </Button>
        )}
      </span>
    );
  }

  const area = imageEdit.crop ?? { x: 0, y: 0, width: imageEdit.image.width, height: imageEdit.image.height };

  // every change is a new edit that the document points to, so undo and older versions simply point to an older one
  const changeImage = (change: { annotations?: Annotation[]; crop?: Box | null }) => {
    const position = getPos();
    if (position === undefined) {
      return;
    }

    const newImageEdit: ImageEdit = { ...imageEdit, ...change, id: crypto.randomUUID() };
    imageEditService.addUnsaved(newImageEdit);

    const transaction = editor.state.tr.setNodeAttribute(position, "src", getImageEditUrl(newImageEdit.id));
    // each change is its own undo step
    editor.view.dispatch(closeHistory(transaction));
  };

  return (
    <span className={styles.frame} style={{ maxWidth: `min(${area.width}px, ${getMaxWidthPercent(imageEdit)}%)` }}>
      {editor.isEditable ? (
        <ImageEditor
          imageEdit={imageEdit}
          area={area}
          alt={alt}
          isSelected={selected}
          onSelect={() => {
            editor.commands.setNodeSelection(getPos() ?? 0);
            editor.view.focus();
          }}
          onChange={changeImage}
          onDelete={() => editor.chain().focus().deleteSelection().run()}
          onLeave={(shouldAddParagraph) => {
            const positionAfter = (getPos() ?? 0) + 1;
            const chain = editor.chain().focus(positionAfter);
            if (shouldAddParagraph) {
              chain.splitBlock();
            }
            chain.run();
          }}
        />
      ) : (
        <AnnotatedImage image={imageEdit.image} annotations={imageEdit.annotations} area={area} alt={alt} />
      )}
    </span>
  );
};
