import Link from "next/link";
import Message from "src/components/message";

export default function NotFoundPage() {
  return (
    <Message title="Document not found" text="It may have been deleted.">
      <Link href="/documents">Back to documents</Link>
    </Message>
  );
}
