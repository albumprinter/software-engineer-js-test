import { useEffect } from 'react';
import { clampOffset, getMoveRanges } from '../utils/movement';
import {
	ANIMATION_FACTOR, DRAG_FACTOR, OPACITY_FACTOR, EPSILON,
} from '../constants';

export const useAnimation = (
	image: HTMLImageElement | undefined,
	offset: { x: number; y: number },
	scale: number,
	isDragging: boolean,
	getDrawDimensions: (s: number) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	canvasRef: React.RefObject<HTMLCanvasElement>,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
) => {
	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext('2d');
		if (!image || !ctx || !canvas) {
			return () => {};
		}

		let rafId: number;

		const animate = () => {
			const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;
			const factor = isDragging ? DRAG_FACTOR : ANIMATION_FACTOR;

			const targetOpacity = 1;
			const opacityFactor = OPACITY_FACTOR;

			currentRef.current.scale = lerp(currentRef.current.scale, scale, factor);
			currentRef.current.opacity = lerp(currentRef.current.opacity, targetOpacity, opacityFactor);

			const dims = getDrawDimensions(currentRef.current.scale);
			if (dims) {
				const currentRanges = getMoveRanges(
					dims.canvasWidth,
					dims.canvasHeight,
					dims.drawWidth,
					dims.drawHeight,
				);
				const nextX = lerp(currentRef.current.x, offset.x, factor);
				const nextY = lerp(currentRef.current.y, offset.y, factor);
				const clamped = clampOffset(nextX, nextY, currentRanges);

				currentRef.current.x = clamped.x;
				currentRef.current.y = clamped.y;

				ctx.clearRect(0, 0, dims.canvasWidth, dims.canvasHeight);
				ctx.globalAlpha = currentRef.current.opacity;
				ctx.drawImage(
					image,
					currentRef.current.x,
					currentRef.current.y,
					dims.drawWidth,
					dims.drawHeight,
				);
			}

			// Continue animation if we haven't reached targets
			const epsilon = EPSILON;
			const isAnimating = Math.abs(currentRef.current.x - offset.x) > epsilon
				|| Math.abs(currentRef.current.y - offset.y) > epsilon
				|| Math.abs(currentRef.current.scale - scale) > epsilon
				|| Math.abs(currentRef.current.opacity - targetOpacity) > epsilon
				|| isDragging;

			if (isAnimating) {
				rafId = requestAnimationFrame(animate);
			}
		};

		rafId = requestAnimationFrame(animate);
		return () => cancelAnimationFrame(rafId);
	}, [image, offset, scale, isDragging, getDrawDimensions, canvasRef, currentRef]);
};
