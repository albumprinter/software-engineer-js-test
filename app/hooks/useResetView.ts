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
	dispatch: React.Dispatch<any>,
	canvasRef: React.RefObject<HTMLCanvasElement>,
) => {
	const resetView = useCallback(() => {
		if (!image || !canvasRef.current) return;
		dispatch({ type: 'RESET_VIEW', canvasWidth: canvasRef.current.width, canvasHeight: canvasRef.current.height });
	}, [image, dispatch, canvasRef]);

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
