import { useRef, useState, useCallback } from 'react';

export const useDrag = (
	image: HTMLImageElement | undefined,
	dispatch: React.Dispatch<any>,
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

		const dx = e.clientX - dragStart.current.x;
		const dy = e.clientY - dragStart.current.y;

		dispatch({ type: 'MOVE', payload: { dx, dy } });

		dragStart.current = { x: e.clientX, y: e.clientY };
	}, [isDragging, image, dispatch]);

	const onMouseUp = useCallback(() => setIsDragging(false), []);

	return {
		isDragging, onMouseDown, onMouseMove, onMouseUp,
	};
};
