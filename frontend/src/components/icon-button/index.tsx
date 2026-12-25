import styles from "./styles.module.css";

export type IconButtonProps = React.ComponentProps<"button"> & {
  label: string;
};

export default function IconButton({ label, ...props }: IconButtonProps) {
  return <button type="button" className={styles.iconButton} title={label} aria-label={label} {...props} />;
}
