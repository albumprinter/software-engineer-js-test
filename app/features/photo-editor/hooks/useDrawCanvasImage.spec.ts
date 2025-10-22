import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useDrawCanvasImage } from "./useDrawCanvasImage";

describe("useDrawCanvasImage", () => {
  let mockCanvasRef: { current: HTMLCanvasElement | null };
  let mockContext: {
    drawImage: ReturnType<typeof vi.fn>;
    clearRect: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    // Mock canvas and its context
    mockContext = {
      drawImage: vi.fn(),
      clearRect: vi.fn(),
    };

    mockCanvasRef = {
      current: {
        width: 500,
        height: 400,
        getContext: () => mockContext,
      } as unknown as HTMLCanvasElement,
    };
  });

  it("should draw image centered when center option is true", () => {
    const { result } = renderHook(() => useDrawCanvasImage(mockCanvasRef));
    const mockImage = {
      width: 800,
      height: 400,
    } as HTMLImageElement;

    const drawResult = result.current.drawImageToCanvas(mockImage, {
      center: true,
    });

    expect(mockContext.drawImage).toHaveBeenCalled();
    expect(drawResult.x).toBe(150); // (800-500) / 2
    expect(drawResult.y).toBe(0); // Image already fits height

    expect(drawResult.width).toBe(800);
    expect(drawResult.height).toBe(400);
  });

  it("should respect provided offsets when drawing", () => {
    const { result } = renderHook(() => useDrawCanvasImage(mockCanvasRef));
    const mockImage = {
      width: 800,
      height: 400,
    } as HTMLImageElement;

    const drawResult = result.current.drawImageToCanvas(mockImage, {
      offsetX: 100,
      offsetY: 50,
    });

    expect(mockContext.drawImage).toHaveBeenCalled();
    expect(drawResult.x).toBe(100);
    expect(drawResult.y).toBe(0); // y offset with no effect since image height matches canvas ratio
  });

  it("should handle portrait images correctly", () => {
    const { result } = renderHook(() => useDrawCanvasImage(mockCanvasRef));
    const mockImage = {
      width: 500,
      height: 1400,
    } as HTMLImageElement;

    const drawResult = result.current.drawImageToCanvas(mockImage, {
      center: true,
    });

    expect(mockContext.drawImage).toHaveBeenCalled();
    expect(drawResult.x).toBe(0); // Image width fits within canvas
    expect(drawResult.y).toBe(500); // (1400 - 400) / 2
  });
});
