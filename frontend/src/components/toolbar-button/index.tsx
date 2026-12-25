import IconButton from "src/components/icon-button";

/** An icon button that quickly shows its name, instead of the browser's slow tooltip. */
export default function ToolbarButton({ label, ...props }: React.ComponentProps<typeof IconButton>) {
  return <IconButton label={label} title={undefined} data-tooltip={label} {...props} />;
}
