"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import ErrorMessage from "src/components/error-message";
import LoadMore from "src/components/load-more";
import Message from "src/components/message";
import { PAGE_SIZE } from "src/constants";
import { dataProvider } from "src/providers/data.provider";
import { Document, DocumentView, FindAllDocumentsDto } from "src/types/document.type";
import { DEFAULT_SORT } from "src/utils/document-sort.util";
import { getNextSkip } from "src/utils/page.util";
import { useDebounceValue, useLocalStorage } from "usehooks-ts";
import DocumentCard from "./document-card";
import DocumentCreateButton from "./document-create-button";
import styles from "./document-list.module.css";
import DocumentTable from "./document-table";
import ViewSwitch from "./view-switch";

const SEARCH_DELAY = 200;

export default function DocumentList() {
  const [view, setView] = useLocalStorage<DocumentView>("documentView", "cards");
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [search, setSearch] = useState("");
  const [contains] = useDebounceValue(search.trim(), SEARCH_DELAY);

  // only the list has columns to sort by
  const params = { contains, ...(view === "list" ? sort : DEFAULT_SORT) };
  const documentsQuery = useInfiniteQuery({
    queryKey: ["documents", "list", params],
    queryFn: ({ pageParam: skip }) => {
      return dataProvider.getList<Document, FindAllDocumentsDto>({
        resource: "documents",
        params: { ...params, skip, take: PAGE_SIZE },
      });
    },
    initialPageParam: 0,
    getNextPageParam: getNextSkip,
    // shows the last result until the next one is there
    placeholderData: keepPreviousData,
  });
  const { data, isError, isPlaceholderData, refetch } = documentsQuery;
  const documents = data?.pages.flatMap((it) => it.items) ?? [];

  const isNothingFound = data !== undefined && !isPlaceholderData && documents.length === 0;
  const hasNoDocuments = isNothingFound && !contains;
  const hasControls = (data !== undefined || contains !== "") && !hasNoDocuments;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1>Documents</h1>
            <p>Write guides, mark up screenshots, export to PDF.</p>
          </div>
          <div className={styles.actions}>
            {hasControls && (
              <label className={styles.search}>
                <Search size={16} />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by title"
                  aria-label="Search documents by title"
                />
              </label>
            )}
            {hasControls && <ViewSwitch view={view} onChange={setView} />}
            <DocumentCreateButton />
          </div>
        </div>
      </header>

      <main className={styles.page}>
        {!data && isError && <ErrorMessage onRetry={refetch} />}
        {hasNoDocuments && (
          <div className={styles.empty}>
            <Message title="No documents yet" text="Create your first document to get started." />
          </div>
        )}
        {isNothingFound && contains && (
          <div className={styles.empty}>
            <Message title="No documents found" text={`No title contains “${contains}”.`} />
          </div>
        )}

        {documents.length > 0 && view === "list" && (
          <DocumentTable documents={documents} sort={sort} onSort={setSort} />
        )}
        {documents.length > 0 && view === "cards" && (
          <ul className={styles.cards}>
            {documents.map((document) => (
              <li key={document.id}>
                <DocumentCard document={document} />
              </li>
            ))}
          </ul>
        )}
        <LoadMore query={documentsQuery} />
      </main>
    </>
  );
}
