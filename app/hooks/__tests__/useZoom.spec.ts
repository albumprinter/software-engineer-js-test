import { renderHook, act } from '@testing-library/react';
import { useZoom } from '../useZoom';
import { MIN_SCALE } from '../../constants';

describe('useZoom', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const getDrawDimensions = (scale: number) => ({
		drawWidth: 1000 * scale,
		drawHeight: 1000 * scale,
		canvasWidth: 1000,
		canvasHeight: 1000,
	});
	let state = { scale: 1, offset: { x: 0, y: 0 } };
	const dispatch = jest.fn((action) => {
		if (typeof action === 'function') {
			state = action(state);
		}
	});

	beforeEach(() => {
		jest.clearAllMocks();
		state = { scale: 1, offset: { x: 0, y: 0 } };
	});

	it('should return a callback', () => {
		const { result } = renderHook(() => useZoom(mockImage, getDrawDimensions, dispatch));
		expect(typeof result.current).toBe('function');
	});

	it('should not dispatch if no image', () => {
		const { result } = renderHook(() => useZoom(undefined, getDrawDimensions, dispatch));
		act(() => {
			result.current(0.1);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should increase scale and center zoom', () => {
		const { result } = renderHook(() => useZoom(mockImage, getDrawDimensions, dispatch));
		act(() => {
			result.current(1); // delta 1, so scale becomes 2
		});
		expect(dispatch).toHaveBeenCalled();
		expect(state.scale).toBe(2);
		// centerX = 500, centerY = 500, ratio = 2
		// nextX = 500 - (500 - 0) * 2 = 500 - 1000 = -500
		// nextY = 500 - (500 - 0) * 2 = 500 - 1000 = -500
		// ranges for scale 2: minX = 1000 - 2000 = -1000, maxX = 0
		// -500 is within [-1000, 0], so it should be -500
		expect(state.offset).toEqual({ x: -500, y: -500 });
	});

	it('should not decrease scale below MIN_SCALE', () => {
		const { result } = renderHook(() => useZoom(mockImage, getDrawDimensions, dispatch));
		act(() => {
			result.current(-0.5);
		});
		expect(state.scale).toBe(MIN_SCALE);
	});

	it('should return same state if scale does not change', () => {
		state = { scale: 1, offset: { x: 0, y: 0 } };
		const { result } = renderHook(() => useZoom(mockImage, getDrawDimensions, dispatch));
		act(() => {
			result.current(0);
		});
		// dispatch is called, but it should return same state
		expect(state.scale).toBe(1);
	});

	it('should update scale even if draw dimensions are missing', () => {
		const nullDims = () => null as any;
		const { result } = renderHook(() => useZoom(mockImage, nullDims, dispatch));
		act(() => {
			result.current(0.5);
		});
		expect(state.scale).toBe(1.5);
	});
});
