/** How the backend answers every list. */
export type PageOf<T> = {
  items: T[];
  total: number;
};
