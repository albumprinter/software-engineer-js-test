import { renderHook, act } from '@testing-library/react';
import { useMovement } from '../useMovement';

describe('useMovement', () => {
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
		const { result } = renderHook(() => useMovement(mockImage, 1, getDrawDimensions, dispatch));
		expect(typeof result.current).toBe('function');
	});

	it('should move offset and clamp it', () => {
		const { result } = renderHook(() => useMovement(mockImage, 1, getDrawDimensions, dispatch));
		act(() => {
			result.current(10, 10);
		});
		// scale 1, canvas 1000, draw 1000 -> ranges: min 0, max 0.
		// offset 0+10=10, clamped to 0.
		expect(state.offset).toEqual({ x: 0, y: 0 });
	});

	it('should move offset within ranges at higher scale', () => {
		state = { scale: 2, offset: { x: -100, y: -100 } };
		const { result } = renderHook(() => useMovement(mockImage, 2, getDrawDimensions, dispatch));
		act(() => {
			result.current(-10, -10);
		});
		// scale 2, canvas 1000, draw 2000 -> ranges: min -1000, max 0.
		// offset -100-10 = -110. Within [-1000, 0].
		expect(state.offset).toEqual({ x: -110, y: -110 });
	});

	it('should do nothing if no image', () => {
		const { result } = renderHook(() => useMovement(undefined, 1, getDrawDimensions, dispatch));
		act(() => {
			result.current(10, 10);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should do nothing if getDrawDimensions returns null', () => {
		const nullDims = () => null;
		const { result } = renderHook(() => useMovement(mockImage, 1, nullDims, dispatch));
		act(() => {
			result.current(10, 10);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});
});
