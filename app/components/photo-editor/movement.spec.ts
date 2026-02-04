import { clampOffset, getMovePossibilities, getMoveRanges } from './movement';

describe('movement helpers', () => {
	test('getMoveRanges computes correct min/max when draw is wider', () => {
		const ranges = getMoveRanges(600, 400, 900, 400);
		expect(ranges).toEqual({
			minX: -300, maxX: 0, minY: 0, maxY: 0,
		});
	});

	test('clampOffset keeps values within ranges', () => {
		const ranges = getMoveRanges(600, 400, 900, 400);
		const clamped = clampOffset(-400, 10, ranges);
		expect(clamped).toEqual({ x: -300, y: 0 });
	});

	test('getMovePossibilities at center allows movement both ways where applicable', () => {
		const ranges = getMoveRanges(600, 400, 900, 400);
		const offset = { x: -150, y: 0 };
		const possible = getMovePossibilities(offset, ranges);
		expect(possible).toEqual({
			canLeft: true, canRight: true, canUp: false, canDown: false,
		});
	});

	test('getMovePossibilities at leftmost disallows further left', () => {
		const ranges = getMoveRanges(600, 400, 900, 400);
		const offset = { x: -300, y: 0 };
		const possible = getMovePossibilities(offset, ranges);
		expect(possible.canLeft).toBe(false);
		expect(possible.canRight).toBe(true);
	});
});
