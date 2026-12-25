import { FindAllDocumentsDto } from "./document.type";

export type DocumentSort = Required<Pick<FindAllDocumentsDto, "orderBy" | "orderDirection">>;
