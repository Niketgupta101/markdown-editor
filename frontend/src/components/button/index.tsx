import styles from "./styles.module.css";

export type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "danger" | "quiet";
};

export default function Button({ variant = "primary", ...props }: ButtonProps) {
  return <button type="button" className={`${styles.button} ${styles[variant]}`} {...props} />;
}
