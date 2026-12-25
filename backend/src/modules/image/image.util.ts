import { IMAGES_FOLDER } from "../../app.constants.js";

export const getImageFilePath = (imageId: string) => {
  return `${IMAGES_FOLDER}/${imageId}`;
};
