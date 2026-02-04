export type Ranges = {
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
};

export function getMoveRanges(
	canvasWidth: number,
	canvasHeight: number,
	drawWidth: number,
	drawHeight: number,
): Ranges {
	return {
		minX: canvasWidth - drawWidth,
		maxX: 0,
		minY: canvasHeight - drawHeight,
		maxY: 0,
	};
}

export function clampOffset(
	x: number,
	y: number,
	ranges: Ranges,
): { x: number; y: number } {
	const clampedX = Math.min(ranges.maxX, Math.max(ranges.minX, x));
	const clampedY = Math.min(ranges.maxY, Math.max(ranges.minY, y));
	return { x: clampedX, y: clampedY };
}

export function getMovePossibilities(
	offset: { x: number; y: number },
	ranges: Ranges,
): { canLeft: boolean; canRight: boolean; canUp: boolean; canDown: boolean } {
	return {
		canLeft: offset.x > ranges.minX,
		canRight: offset.x < ranges.maxX,
		canUp: offset.y > ranges.minY,
		canDown: offset.y < ranges.maxY,
	};
}
