import { useCallback } from 'react';
import { clampOffset, getMoveRanges } from '@app/utils/movement';

export const useZoom = (
	image: HTMLImageElement | undefined,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setScale: React.Dispatch<React.SetStateAction<number>>,
	setOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>,
) => useCallback((delta: number) => {
	if (!image) return;
	setScale((oldScale) => {
		const newScale = Math.max(1, oldScale + delta);
		if (newScale === oldScale) return oldScale;

		const dimsOld = getDrawDimensions(oldScale);
		const dimsNew = getDrawDimensions(newScale);

		if (dimsOld && dimsNew) {
			setOffset((prev) => {
				const ratio = newScale / oldScale;
				const centerX = dimsOld.canvasWidth / 2;
				const centerY = dimsOld.canvasHeight / 2;

				const nextX = centerX - (centerX - prev.x) * ratio;
				const nextY = centerY - (centerY - prev.y) * ratio;

				const ranges = getMoveRanges(
					dimsNew.canvasWidth,
					dimsNew.canvasHeight,
					dimsNew.drawWidth,
					dimsNew.drawHeight,
				);
				return clampOffset(nextX, nextY, ranges);
			});
		}
		return newScale;
	});
}, [image, getDrawDimensions, setScale, setOffset]);
