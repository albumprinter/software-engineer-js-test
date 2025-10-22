import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TPhoto } from "@/types";
import { convertTPhotoToHTMLImage } from "./convertTPhotoToHTMLImage";

describe("convertTPhotoToHTMLImage", () => {
  let originalImage: typeof Image;
  let mockImage: any;

  beforeEach(() => {
    // Save original Image constructor
    originalImage = global.Image;

    // Create mock image
    mockImage = {
      src: "",
      onload: null,
      onerror: null,
    };

    // Mock Image constructor
    global.Image = vi.fn(() => mockImage) as any;
  });

  afterEach(() => {
    // Restore original Image constructor
    global.Image = originalImage;
  });

  it("should create an Image with the correct src", async () => {
    const mockPhoto: TPhoto = {
      id: "123",
      src: "test-image-url.jpg",
      width: 100,
      height: 100,
      x: 0,
      y: 0,
    };

    const promise = convertTPhotoToHTMLImage(mockPhoto);

    // Check Image was created
    expect(global.Image).toHaveBeenCalled();

    // Check src was set correctly
    expect(mockImage.src).toBe(mockPhoto.src);

    // Simulate successful load
    mockImage.onload();

    // Check promise resolves with the image
    await expect(promise).resolves.toBe(mockImage);
  });
});
