import { useEffect } from 'react';
import { clampOffset, getMoveRanges } from '@app/utils/movement';

export const useClampOnScale = (
	image: HTMLImageElement | undefined,
	scale: number,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setOffset: (v: { x: number; y: number }) => void,
) => {
	useEffect(() => {
		if (!image) return;
		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const ranges = getMoveRanges(
			dims.canvasWidth,
			dims.canvasHeight,
			dims.drawWidth,
			dims.drawHeight,
		);
		setOffset((prev) => clampOffset(prev.x, prev.y, ranges));
	}, [image, scale, getDrawDimensions, setOffset]);
};
