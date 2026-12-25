import styles from "./styles.module.css";

export type MessageProps = {
  title: string;
  text: string;
  children?: React.ReactNode;
};

export default function Message({ title, text, children }: MessageProps) {
  return (
    <div className={styles.message}>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
