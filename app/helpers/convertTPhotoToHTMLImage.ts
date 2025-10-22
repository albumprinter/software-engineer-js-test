import type { TPhoto } from "@/types";

/**
 * Converts a TPhoto object to an HTMLImageElement
 * Returns a promise that resolves when the image is loaded
 */
export function convertTPhotoToHTMLImage(
  photo: TPhoto,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => resolve(img);
    img.onerror = (error) =>
      reject(new Error(`Failed to load image: ${error}`));

    // Set the source to the TPhoto's src property
    img.src = photo.src;
  });
}
