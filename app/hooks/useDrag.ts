import { useRef, useState, useCallback } from 'react';
import { getMoveRanges, clampOffset } from '../utils/movement';

export const useDrag = (
	image: HTMLImageElement | undefined,
	scale: number,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setOffset: (v: ((prev: { x: number; y: number }) => { x: number; y: number })) => void,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
) => {
	const [isDragging, setIsDragging] = useState(false);
	const dragStart = useRef({ x: 0, y: 0 });

	const onMouseDown = useCallback((e: React.MouseEvent) => {
		if (!image) return;
		setIsDragging(true);
		dragStart.current = { x: e.clientX, y: e.clientY };
	}, [image]);

	const onMouseMove = useCallback((e: React.MouseEvent) => {
		if (!isDragging || !image) return;
		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const {
			drawWidth, drawHeight, canvasWidth, canvasHeight,
		} = dims;

		const dx = e.clientX - dragStart.current.x;
		const dy = e.clientY - dragStart.current.y;

		setOffset((prev) => {
			const newX = prev.x + dx;
			const newY = prev.y + dy;

			const ranges = getMoveRanges(canvasWidth, canvasHeight, drawWidth, drawHeight);
			const clamped = clampOffset(newX, newY, ranges);

			currentRef.current.x = clamped.x;
			currentRef.current.y = clamped.y;

			return clamped;
		});

		dragStart.current = { x: e.clientX, y: e.clientY };
	}, [isDragging, image, scale, getDrawDimensions, setOffset, currentRef]);

	const onMouseUp = useCallback(() => setIsDragging(false), []);

	return {
		isDragging, onMouseDown, onMouseMove, onMouseUp,
	};
};
