import Button from "../button";
import Message from "../message";

export type ErrorMessageProps = {
  onRetry: () => void;
};

export default function ErrorMessage({ onRetry }: ErrorMessageProps) {
  return (
    <Message title="Something went wrong" text="We could not load this page. Your documents are safe.">
      <Button onClick={onRetry}>Try again</Button>
    </Message>
  );
}
