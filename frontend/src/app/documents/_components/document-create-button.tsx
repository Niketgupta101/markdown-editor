import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "src/components/button";
import { dataProvider } from "src/providers/data.provider";
import { noticeService } from "src/services/notice.service";
import { Document } from "src/types/document.type";

export default function DocumentCreateButton() {
  const router = useRouter();

  const {
    mutate: createDocument,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: () => dataProvider.create<Document>({ resource: "documents" }),
    onSuccess: ({ id }) => router.push(`/documents/${id}`),
    onError: (error) => noticeService.showError("Could not create a document.", error),
  });

  return (
    // stays disabled until the new document is open
    <Button onClick={() => createDocument()} disabled={isPending || isSuccess}>
      <Plus size={16} /> New document
    </Button>
  );
}
