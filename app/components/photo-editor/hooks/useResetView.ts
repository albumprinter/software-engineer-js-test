import { useCallback, useMemo } from 'react';

export const useResetView = (
	image: HTMLImageElement | undefined,
	scale: number,
	offset: { x: number; y: number },
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setScale: (v: number) => void,
	setOffset: (v: { x: number; y: number }) => void,
) => {
	const resetView = useCallback(() => {
		if (!image) return;
		setScale(1);
		const dims = getDrawDimensions(1);
		if (dims) {
			setOffset({
				x: (dims.canvasWidth - dims.drawWidth) / 2,
				y: (dims.canvasHeight - dims.drawHeight) / 2,
			});
		}
	}, [image, getDrawDimensions, setOffset, setScale]);

	const isDefaultView = useMemo(() => {
		if (!image || scale !== 1) return false;
		const defaultDims = getDrawDimensions(1);
		if (!defaultDims) return true;
		const defaultX = (defaultDims.canvasWidth - defaultDims.drawWidth) / 2;
		const defaultY = (defaultDims.canvasHeight - defaultDims.drawHeight) / 2;
		return Math.abs(offset.x - defaultX) < 0.1 && Math.abs(offset.y - defaultY) < 0.1;
	}, [image, scale, offset, getDrawDimensions]);

	return { resetView, isDefaultView };
};
