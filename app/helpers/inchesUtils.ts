import { appConfig } from "@/config";
import type { TPrintDescription } from "@/types";

export function printDescriptionToInches(
  printDescription: TPrintDescription,
): TPrintDescription {
  return {
    canvas: {
      width: pixelsToInches(printDescription.canvas.width),
      height: pixelsToInches(printDescription.canvas.height),
      photo: printDescription.canvas.photo
        ? {
            ...printDescription.canvas.photo,
            width: pixelsToInches(printDescription.canvas.photo.width),
            height: pixelsToInches(printDescription.canvas.photo.height),
            x: pixelsToInches(printDescription.canvas.photo.x),
            y: pixelsToInches(printDescription.canvas.photo.y),
          }
        : null,
    },
  } satisfies TPrintDescription;
}

export function printDescriptionToPixels(
  printDescription: TPrintDescription,
): TPrintDescription {
  return {
    canvas: {
      width: inchesToPixels(printDescription.canvas.width),
      height: inchesToPixels(printDescription.canvas.height),
      photo: printDescription.canvas.photo
        ? {
            ...printDescription.canvas.photo,
            width: inchesToPixels(printDescription.canvas.photo.width),
            height: inchesToPixels(printDescription.canvas.photo.height),
            x: inchesToPixels(printDescription.canvas.photo.x),
            y: inchesToPixels(printDescription.canvas.photo.y),
          }
        : null,
    },
  } satisfies TPrintDescription;
}

export function inchesToPixels(inches: number) {
  return inches * appConfig.PIXELS_PER_INCH;
}

export function pixelsToInches(pixels: number) {
  return pixels / appConfig.PIXELS_PER_INCH;
}
