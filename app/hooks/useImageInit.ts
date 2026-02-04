import { useEffect } from 'react';

export const useImageInit = (
	image: HTMLImageElement | undefined,
	getDrawDimensions: (s: number, imgOverride?: HTMLImageElement) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	dispatch: React.Dispatch<any>,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
	isImportingRef: React.MutableRefObject<boolean>,
) => {
	useEffect(() => {
		if (image) {
			if (isImportingRef.current) {
				isImportingRef.current = false;
				return;
			}
			dispatch((state: any) => {
				const dims = getDrawDimensions(1);
				if (!dims) return state;
				const initialOffset = {
					x: (dims.canvasWidth - dims.drawWidth) / 2,
					y: (dims.canvasHeight - dims.drawHeight) / 2,
				};
				currentRef.current = { ...initialOffset, scale: 1, opacity: 0 };
				return { ...state, scale: 1, offset: initialOffset };
			});
		}
	}, [image, getDrawDimensions, isImportingRef, dispatch, currentRef]);
};
