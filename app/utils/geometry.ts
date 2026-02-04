import { getMoveRanges, clampOffset, Ranges } from './movement';
import { getDrawDimensions } from './canvas-helpers';

export interface EditorDimensions {
	drawWidth: number;
	drawHeight: number;
	canvasWidth: number;
	canvasHeight: number;
}

export interface Geometry {
	dims: EditorDimensions;
	ranges: Ranges;
}

export function getGeometry(
	image: HTMLImageElement,
	canvasWidth: number,
	canvasHeight: number,
	scale: number,
): Geometry {
	const dims = getDrawDimensions(image, canvasWidth, canvasHeight, scale);
	const ranges = getMoveRanges(
		dims.canvasWidth,
		dims.canvasHeight,
		dims.drawWidth,
		dims.drawHeight,
	);
	return { dims, ranges };
}

export function getClampedOffset(
	image: HTMLImageElement,
	canvasWidth: number,
	canvasHeight: number,
	scale: number,
	x: number,
	y: number,
): { x: number; y: number } {
	const { ranges } = getGeometry(image, canvasWidth, canvasHeight, scale);
	return clampOffset(x, y, ranges);
}

export function getDefaultOffset(
	image: HTMLImageElement,
	canvasWidth: number,
	canvasHeight: number,
): { x: number; y: number } {
	const { dims } = getGeometry(image, canvasWidth, canvasHeight, 1);
	return {
		x: (dims.canvasWidth - dims.drawWidth) / 2,
		y: (dims.canvasHeight - dims.drawHeight) / 2,
	};
}
