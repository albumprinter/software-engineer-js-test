import { useCallback } from 'react';
import { clampOffset, getMoveRanges } from '../utils/movement';

export const useMovement = (
	image: HTMLImageElement | undefined,
	scale: number,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	dispatch: React.Dispatch<any>,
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
	dispatch((state: any) => ({
		...state,
		offset: clampOffset(state.offset.x + dx, state.offset.y + dy, ranges),
	}));
}, [image, getDrawDimensions, scale, dispatch]);
