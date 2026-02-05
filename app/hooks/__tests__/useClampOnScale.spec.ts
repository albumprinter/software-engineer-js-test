import { renderHook } from '@testing-library/react';
import { useClampOnScale } from '../useClampOnScale';

describe('useClampOnScale', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const getDrawDimensions = (scale: number) => ({
		drawWidth: 1000 * scale,
		drawHeight: 1000 * scale,
		canvasWidth: 1000,
		canvasHeight: 1000,
	});
	let state = { scale: 1, offset: { x: 10, y: 10 } };
	const dispatch = jest.fn((action) => {
		if (typeof action === 'function') {
			state = action(state);
		}
	});

	beforeEach(() => {
		jest.clearAllMocks();
		state = { scale: 1, offset: { x: 10, y: 10 } };
	});

	it('should clamp offset on scale change', () => {
		// Initial scale 1, offset {10, 10} is invalid (max is 0)
		renderHook(({ scale }) => useClampOnScale(mockImage, scale, getDrawDimensions, dispatch), {
			initialProps: { scale: 1 },
		});
		expect(dispatch).toHaveBeenCalled();
		expect(state.offset).toEqual({ x: 0, y: 0 });
	});

	it('should clamp offset to new range when scale increases', () => {
		state = { scale: 2, offset: { x: 50, y: 50 } };
		renderHook(({ scale }) => useClampOnScale(mockImage, scale, getDrawDimensions, dispatch), {
			initialProps: { scale: 2 },
		});
		// scale 2, canvas 1000, draw 2000 -> ranges [-1000, 0]
		// 50 clamped to 0
		expect(state.offset).toEqual({ x: 0, y: 0 });
	});

	it('should do nothing when image is undefined', () => {
		renderHook(
			({ scale }) => useClampOnScale(undefined, scale, getDrawDimensions, dispatch as any),
			{ initialProps: { scale: 1 } },
		);
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should do nothing when getDrawDimensions returns null', () => {
		const nullDims = () => null as any;
		renderHook(({ scale }) => useClampOnScale(mockImage, scale, nullDims, dispatch), {
			initialProps: { scale: 1 },
		});
		expect(dispatch).not.toHaveBeenCalled();
	});
});
