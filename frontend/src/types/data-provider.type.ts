export type GetListParams<TParams> = {
  resource: string;
  params?: TParams;
};

export type GetOneParams = {
  resource: string;
  id: string;
};

export type CreateParams<TVariables> = {
  resource: string;
  variables?: TVariables;
};

export type UpdateParams<TVariables> = {
  resource: string;
  id: string;
  variables: TVariables;
  // finishes the request even when the page is closed
  keepalive?: boolean;
};

export type DeleteOneParams = {
  resource: string;
  id: string;
};
