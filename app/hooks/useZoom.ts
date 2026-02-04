import { useCallback } from 'react';
import { getClampedOffset } from '../utils/geometry';
import { MIN_SCALE } from '../constants';

export const useZoom = (
	image: HTMLImageElement | undefined,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	dispatch: React.Dispatch<any>,
) => useCallback((delta: number) => {
	if (!image) return;
	dispatch((state: any) => {
		const oldScale = state.scale;
		const newScale = Math.max(MIN_SCALE, oldScale + delta);
		if (newScale === oldScale) return state;

		const dimsOld = getDrawDimensions(oldScale);
		const dimsNew = getDrawDimensions(newScale);

		if (dimsOld && dimsNew) {
			const ratio = newScale / oldScale;
			const centerX = dimsOld.canvasWidth / 2;
			const centerY = dimsOld.canvasHeight / 2;

			const nextX = centerX - (centerX - state.offset.x) * ratio;
			const nextY = centerY - (centerY - state.offset.y) * ratio;

			const clamped = getClampedOffset(
				image,
				dimsNew.canvasWidth,
				dimsNew.canvasHeight,
				newScale,
				nextX,
				nextY,
			);

			return {
				...state,
				scale: newScale,
				offset: clamped,
			};
		}
		return { ...state, scale: newScale };
	});
}, [image, getDrawDimensions, dispatch]);
