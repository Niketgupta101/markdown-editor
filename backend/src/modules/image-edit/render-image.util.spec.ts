import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { getMaxWidthPercent, renderImage } from "./render-image.util.js";

/** An image with black and white columns of one pixel, like very small text. */
const createStripes = (width: number, height: number) => {
  const pixels = Buffer.from(Array.from({ length: width * height }, (_, index) => (index % width) % 2 && 255));

  return sharp(pixels, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();
};

const getPixels = async (content: Buffer) => {
  const { data, info } = await sharp(content)
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const getColor = (x: number, y: number) => {
    const start = (y * info.width + x) * info.channels;
    return Array.from(data.subarray(start, start + 3));
  };

  return { width: info.width, height: info.height, getColor };
};

describe("render-image.util", () => {
  describe("renderImage()", () => {
    it("should return the uploaded file itself when there is nothing to change", async () => {
      const uploadedImage = await createStripes(20, 10);
      const image = { mimeType: "image/png", width: 20, height: 10 };
      const { content, mimeType } = await renderImage({ uploadedImage, image, crop: null, annotations: [] });

      expect(content).toBe(uploadedImage);
      expect(mimeType).toBe("image/png");
    });

    it("should cut out exactly the crop, with the shapes at their place", async () => {
      const uploadedImage = await sharp({ create: { width: 200, height: 100, channels: 3, background: "white" } })
        .png()
        .toBuffer();
      const image = { mimeType: "image/png", width: 200, height: 100 };
      const crop = { x: 50, y: 20, width: 100, height: 60 };
      const rectangle = { id: "r", type: "rectangle", color: "#ff0000", x: 60, y: 30, width: 40, height: 30 } as const;
      const { content } = await renderImage({ uploadedImage, image, crop, annotations: [rectangle] });
      const { width, height, getColor } = await getPixels(content);

      expect([width, height]).toEqual([100, 60]);
      // the left side of the rectangle, and its empty middle
      expect(getColor(10, 25)).toEqual([255, 0, 0]);
      expect(getColor(30, 25)).toEqual([255, 255, 255]);
    });

    it("should destroy the details below a blur and keep the rest sharp", async () => {
      const uploadedImage = await createStripes(200, 100);
      const image = { mimeType: "image/png", width: 200, height: 100 };
      const blur = { id: "b", type: "blur", x: 40, y: 20, width: 80, height: 40 } as const;
      const { content } = await renderImage({ uploadedImage, image, crop: null, annotations: [blur] });
      const { getColor } = await getPixels(content);

      expect(Math.abs(getColor(80, 40)[0] - getColor(81, 40)[0])).toBeLessThan(5);
      expect([getColor(10, 40)[0], getColor(11, 40)[0]]).toEqual([0, 255]);
    });

    it("should accept a blur that is partly or completely outside of the image", async () => {
      const uploadedImage = await createStripes(200, 100);
      const image = { mimeType: "image/png", width: 200, height: 100 };
      const blurPartlyOutside = { id: "a", type: "blur", x: -20, y: 80, width: 60, height: 60 } as const;
      const blurOutside = { id: "b", type: "blur", x: 300, y: 300, width: 20, height: 20 } as const;
      const { content } = await renderImage({
        uploadedImage,
        image,
        crop: null,
        annotations: [blurPartlyOutside, blurOutside],
      });
      const { width, height } = await getPixels(content);

      expect([width, height]).toEqual([200, 100]);
    });

    it("should turn a photo that is stored sideways upright before cropping it", async () => {
      const top = await sharp({ create: { width: 20, height: 40, channels: 3, background: "red" } })
        .png()
        .toBuffer();
      // orientation 6 is shown a quarter turn clockwise, so the left side becomes the top
      const uploadedImage = await sharp({ create: { width: 80, height: 40, channels: 3, background: "blue" } })
        .composite([{ input: top, left: 0, top: 0 }])
        .withMetadata({ orientation: 6 })
        .png()
        .toBuffer();
      const image = { mimeType: "image/png", width: 40, height: 80 };
      const crop = { x: 0, y: 0, width: 40, height: 40 };
      const { content } = await renderImage({ uploadedImage, image, crop, annotations: [] });
      const { getColor } = await getPixels(content);

      expect(getColor(20, 5)).toEqual([255, 0, 0]);
      expect(getColor(20, 35)).toEqual([0, 0, 255]);
    });

    it("should make a very large image smaller, in the same proportions", async () => {
      const uploadedImage = await sharp({ create: { width: 5000, height: 1000, channels: 3, background: "white" } })
        .png()
        .toBuffer();
      const image = { mimeType: "image/png", width: 5000, height: 1000 };
      const { content } = await renderImage({ uploadedImage, image, crop: null, annotations: [] });
      const { width, height } = await sharp(content).metadata();

      expect([width, height]).toEqual([4000, 800]);
    });
  });

  describe("getMaxWidthPercent()", () => {
    it("should never show a crop taller than the whole image", () => {
      const image = { width: 1000, height: 500 };

      expect(getMaxWidthPercent(image, null)).toBe(100);
      expect(getMaxWidthPercent(image, { x: 0, y: 0, width: 1000, height: 200 })).toBe(100);
      // a quarter of the width at full height
      expect(getMaxWidthPercent(image, { x: 0, y: 0, width: 250, height: 500 })).toBe(25);
    });
  });
});
