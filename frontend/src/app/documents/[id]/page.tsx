"use client";

import { useQuery } from "@tanstack/react-query";
import { notFound, useParams } from "next/navigation";
import ErrorMessage from "src/components/error-message";
import { dataProvider } from "src/providers/data.provider";
import { Document } from "src/types/document.type";
import DocumentEditor from "./_components/document-editor";

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const {
    data: document,
    error,
    refetch,
  } = useQuery({
    queryKey: ["documents", "one", id],
    queryFn: () => dataProvider.getOne<Document>({ resource: "documents", id }),
    // always opens the latest version, and never replaces it while the user is writing
    gcTime: 0,
    staleTime: Infinity,
  });

  if (document) {
    return <DocumentEditor document={document} />;
  }

  if (error?.statusCode === 404) {
    notFound();
  }

  return error ? <ErrorMessage onRetry={refetch} /> : null;
}
