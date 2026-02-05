import { useEffect } from 'react';
import { getDefaultOffset } from '../utils/geometry';
import { CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, PPI } from '../constants';

export const useImageInit = (
	image: HTMLImageElement | undefined,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
	isImportingRef: React.MutableRefObject<boolean>,
) => {
	useEffect(() => {
		if (image) {
			if (isImportingRef.current) {
				isImportingRef.current = false;
				return;
			}
			const canvasWidth = CANVAS_WIDTH_INCHES * PPI;
			const canvasHeight = CANVAS_HEIGHT_INCHES * PPI;
			const initialOffset = getDefaultOffset(image, canvasWidth, canvasHeight);

			currentRef.current = { ...initialOffset, scale: 1, opacity: 0 };
		}
	}, [image, isImportingRef, currentRef]);
};
