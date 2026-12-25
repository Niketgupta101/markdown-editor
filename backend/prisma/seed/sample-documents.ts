import { readdir, readFile } from "node:fs/promises";
import { getShownTitle } from "../../src/modules/document/document.util.js";
import { ImageEditService } from "../../src/modules/image-edit/image-edit.service.js";
import { ImageService } from "../../src/modules/image/image.service.js";
import { PrismaService } from "../../src/modules/prisma/prisma.service.js";

const SAMPLES_FOLDER = "prisma/seed/samples";
const HOUR = 60 * 60 * 1000;

const prismaService = new PrismaService();
const imageEditService = new ImageEditService(prismaService, new ImageService(prismaService));

const addSampleDocuments = async () => {
  const sampleNames = (await readdir(SAMPLES_FOLDER)).sort();

  for (const [index, sampleName] of sampleNames.entries()) {
    const sampleMarkdown = await readFile(`${SAMPLES_FOLDER}/${sampleName}/document.md`, "utf8");
    const markdown = await uploadImages(sampleName, sampleMarkdown);
    // dated back, so the first edit keeps the original sample in the version history
    const lastModifiedAt = new Date(Date.now() - (index + 1) * HOUR);

    await prismaService.document.create({
      data: {
        shownTitle: getShownTitle({ title: null, markdown }),
        markdown,
        createdAt: lastModifiedAt,
        lastModifiedAt,
      },
    });
  }
};

/** Uploads the images of a sample and returns its markdown pointing to them. */
const uploadImages = async (sampleName: string, markdown: string) => {
  for (const fileName of await readdir(`${SAMPLES_FOLDER}/${sampleName}/images`)) {
    const uploadedImage = await readFile(`${SAMPLES_FOLDER}/${sampleName}/images/${fileName}`);
    const imageEdit = await imageEditService.create(uploadedImage);
    markdown = markdown.replaceAll(`./images/${fileName}`, `/api/image-edits/${imageEdit.id}/image`);
  }

  return markdown;
};

// images are never deleted, so having one means the samples were added before.
// this way they stay deleted when the user deletes them
if ((await prismaService.image.count()) === 0) {
  await addSampleDocuments();
}

await prismaService.$disconnect();
