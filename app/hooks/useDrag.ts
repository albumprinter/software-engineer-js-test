import { useRef, useState } from 'react';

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

	const onMouseDown = (e: React.MouseEvent) => {
		if (!image) return;
		setIsDragging(true);
		dragStart.current = { x: e.clientX, y: e.clientY };
	};

	const onMouseMove = (e: React.MouseEvent) => {
		if (!isDragging || !image) return;
		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const {
			drawWidth, drawHeight, canvasWidth, canvasHeight,
		} = dims;

		const dx = e.clientX - dragStart.current.x;
		const dy = e.clientY - dragStart.current.y;

		setOffset((prev) => {
			let newX = prev.x + dx;
			let newY = prev.y + dy;

			newX = Math.min(0, Math.max(canvasWidth - drawWidth, newX));
			newY = Math.min(0, Math.max(canvasHeight - drawHeight, newY));

			currentRef.current.x = newX;
			currentRef.current.y = newY;

			return { x: newX, y: newY };
		});

		dragStart.current = { x: e.clientX, y: e.clientY };
	};

	const onMouseUp = () => setIsDragging(false);

	return {
		isDragging, onMouseDown, onMouseMove, onMouseUp,
	};
};
