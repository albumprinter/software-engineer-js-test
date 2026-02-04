import { useEffect } from 'react';
import { clampOffset, getMoveRanges } from '@app/utils/movement';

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
		let rafId: number;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext('2d');

		const animate = () => {
			if (!image || !ctx || !canvas) return;

			const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;
			const factor = isDragging ? 1 : 0.15;

			currentRef.current.scale = lerp(currentRef.current.scale, scale, factor);
			currentRef.current.opacity = lerp(currentRef.current.opacity, 1, 0.1);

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

			rafId = requestAnimationFrame(animate);
		};

		rafId = requestAnimationFrame(animate);
		return () => cancelAnimationFrame(rafId);
	}, [image, offset, scale, isDragging, getDrawDimensions, canvasRef, currentRef]);
};
