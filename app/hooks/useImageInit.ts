import { useEffect } from 'react';

export const useImageInit = (
	image: HTMLImageElement | undefined,
	getDrawDimensions: (s: number, imgOverride?: HTMLImageElement) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setScale: (v: number) => void,
	setOffset: (v: { x: number; y: number }) => void,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
	isImportingRef: React.MutableRefObject<boolean>,
) => {
	useEffect(() => {
		if (image) {
			if (isImportingRef.current) {
				isImportingRef.current = false;
				return;
			}
			setScale(1);
			const dims = getDrawDimensions(1);
			if (dims) {
				const initialOffset = {
					x: (dims.canvasWidth - dims.drawWidth) / 2,
					y: (dims.canvasHeight - dims.drawHeight) / 2,
				};
				setOffset(initialOffset);
				currentRef.current = { ...initialOffset, scale: 1, opacity: 0 };
			}
		}
	}, [image, getDrawDimensions, isImportingRef, setOffset, setScale, currentRef]);
};
