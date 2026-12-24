// the defaults are for running outside docker
export const DATA_FOLDER = process.env.DATA_FOLDER ?? "data";
export const GOTENBERG_URL = process.env.GOTENBERG_URL ?? "http://localhost:3030";

export const DATABASE_URL = `file:${DATA_FOLDER}/database.sqlite`;
