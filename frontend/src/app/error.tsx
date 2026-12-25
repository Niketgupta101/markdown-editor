"use client";

import ErrorMessage from "src/components/error-message";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <ErrorMessage onRetry={retry} />;
}
