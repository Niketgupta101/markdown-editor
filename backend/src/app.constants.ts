// the defaults are for running outside docker
const DATA_FOLDER = process.env.DATA_FOLDER ?? "data";
export const GOTENBERG_URL = process.env.GOTENBERG_URL ?? "http://localhost:3030";

export const DATABASE_URL = `file:${DATA_FOLDER}/database.sqlite`;
export const IMAGES_FOLDER = `${DATA_FOLDER}/images`;
export const PDF_EXPORTS_FOLDER = `${DATA_FOLDER}/pdf-exports`;
