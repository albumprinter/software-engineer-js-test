export function useDrawCanvasImage(
  canvas?: React.RefObject<HTMLCanvasElement>,
) {
  interface DrawResult {
    // width and height in pixels
    width: number;
    height: number;

    // x, y offset from top left corner
    x: number;
    y: number;
  }

  const defaultDrawResult = { width: 0, height: 0, x: 0, y: 0 };

  /**
   * Calculates dimensions and positions for drawing an image on canvas
   */
  const calculateImageDimensions = (
    photo: HTMLImageElement,
    canvasWidth: number,
    canvasHeight: number,
  ) => {
    const canvasRatio = canvasWidth / canvasHeight;
    const photoRatio = photo.width / photo.height;

    let sourceWidth: number, sourceHeight: number;

    if (photoRatio > canvasRatio) {
      // Photo is wider than canvas proportionally
      sourceHeight = photo.height;
      sourceWidth = photo.height * canvasRatio;
      const maxOffsetX = photo.width - sourceWidth;

      return { sourceWidth, sourceHeight, maxOffsetX, maxOffsetY: 0 };
    } else {
      // Photo is taller than canvas proportionally
      sourceWidth = photo.width;
      sourceHeight = photo.width / canvasRatio;
      const maxOffsetY = photo.height - sourceHeight;

      return { sourceWidth, sourceHeight, maxOffsetX: 0, maxOffsetY };
    }
  };

  /**
   * Core draw function that handles both initial and movement drawing
   */
  const drawImageToCanvas = (
    photo: HTMLImageElement,
    options: { offsetX?: number; offsetY?: number; center?: boolean } = {},
  ): DrawResult => {
    if (!canvas?.current) return defaultDrawResult;

    const ctx = canvas?.current?.getContext("2d");

    if (!ctx) return defaultDrawResult;

    const canvasWidth = canvas.current.width;
    const canvasHeight = canvas.current.height;

    const { sourceWidth, sourceHeight, maxOffsetX, maxOffsetY } =
      calculateImageDimensions(photo, canvasWidth, canvasHeight);

    // Calculate offset based on options
    let x = options.offsetX ?? 0;
    let y = options.offsetY ?? 0;

    if (options.center) {
      // Center the image
      x = maxOffsetX > 0 ? maxOffsetX / 2 : 0;
      y = maxOffsetY > 0 ? maxOffsetY / 2 : 0;
    } else {
      // Bound the offsets to valid ranges
      x = Math.max(0, Math.min(x, maxOffsetX));
      y = Math.max(0, Math.min(y, maxOffsetY));
    }

    ctx.drawImage(
      photo,
      x,
      y,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvasWidth,
      canvasHeight,
    );

    return { width: photo.width, height: photo.height, x, y };
  };

  return { drawImageToCanvas };
}
