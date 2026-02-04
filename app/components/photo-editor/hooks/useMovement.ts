import { useCallback } from 'react';
import { clampOffset, getMoveRanges } from '@app/utils/movement';

export const useMovement = (
	image: HTMLImageElement | undefined,
	scale: number,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setOffset: (
		v:
		| ((prev: { x: number; y: number }) => { x: number; y: number })
		| { x: number; y: number }
	) => void,
) => useCallback((dx: number, dy: number) => {
	if (!image) return;
	const dims = getDrawDimensions(scale);
	if (!dims) return;
	const ranges = getMoveRanges(
		dims.canvasWidth,
		dims.canvasHeight,
		dims.drawWidth,
		dims.drawHeight,
	);
	setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, ranges));
}, [image, getDrawDimensions, scale, setOffset]);
