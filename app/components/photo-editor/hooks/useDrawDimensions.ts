import { useCallback } from 'react';

import { getDrawDimensions as computeDims } from '@app/utils/canvas-helpers';

export const useDrawDimensions = (
	image?: HTMLImageElement,
	canvasRef?: React.RefObject<HTMLCanvasElement>,
) => useCallback((scale: number, imgOverride?: HTMLImageElement) => {
	const img = imgOverride || image;
	if (!img || !canvasRef?.current) return null;
	const c = canvasRef.current;
	return computeDims(img, c.width, c.height, scale);
}, [image, canvasRef]);
