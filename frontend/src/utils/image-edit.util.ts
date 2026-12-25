import { API_URL } from "src/constants";

const IMAGE_EDIT_URL = /\/api\/image-edits\/([\w-]+)\/image/;

export const getImageEditUrl = (imageEditId: string) => `${API_URL}/image-edits/${imageEditId}/image`;

export const getImageEditId = (url: string) => url.match(IMAGE_EDIT_URL)?.[1];
