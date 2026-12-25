"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/clients/query.client";

export default function RootLayoutClient({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
