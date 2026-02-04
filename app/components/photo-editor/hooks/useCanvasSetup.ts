import { useEffect } from 'react';
import { CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, PPI } from '@app/constants';

export const useCanvasSetup = (canvasRef: React.RefObject<HTMLCanvasElement>) => {
	useEffect(() => {
		if (canvasRef.current) {
			const canvas = canvasRef.current;
			canvas.width = CANVAS_WIDTH_INCHES * PPI;
			canvas.height = CANVAS_HEIGHT_INCHES * PPI;
		}
	}, [canvasRef]);
};
