import { useEffect } from "react";
import { useIntersectionObserver } from "usehooks-ts";
import Button from "../button";
import styles from "./styles.module.css";

export type LoadMoreProps = {
  // from useInfiniteQuery
  query: {
    hasNextPage: boolean;
    isFetching: boolean;
    isFetchNextPageError: boolean;
    fetchNextPage: () => Promise<unknown>;
  };
};

/** The end of a list, which loads the next page shortly before the user gets there. */
export default function LoadMore({ query }: LoadMoreProps) {
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: "400px" });

  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage();
    }
  }, [isIntersecting, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  if (!hasNextPage) {
    return null;
  }

  return (
    <div ref={ref} className={styles.end}>
      {isFetchNextPageError && !isFetching ? (
        <>
          More could not be loaded.
          <Button variant="secondary" onClick={() => fetchNextPage()}>
            Try again
          </Button>
        </>
      ) : (
        "Loading more…"
      )}
    </div>
  );
}
