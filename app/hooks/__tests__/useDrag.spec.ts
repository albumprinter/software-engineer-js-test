import { renderHook, act } from '@testing-library/react';
import { useDrag } from '../useDrag';

describe('useDrag', () => {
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
	const currentRef = {
		current: {
			x: 0, y: 0, scale: 1, opacity: 1,
		},
	};

	beforeEach(() => {
		jest.clearAllMocks();
		state = { scale: 1, offset: { x: 0, y: 0 } };
		currentRef.current = {
			x: 0, y: 0, scale: 1, opacity: 1,
		};
	});

	it('should handle drag lifecycle', () => {
		const { result } = renderHook(() => useDrag(
			mockImage,
			2,
			getDrawDimensions,
			dispatch,
			currentRef as any,
		));

		expect(result.current.isDragging).toBe(false);

		act(() => {
			result.current.onMouseDown({ clientX: 100, clientY: 100 } as any);
		});
		expect(result.current.isDragging).toBe(true);

		act(() => {
			result.current.onMouseMove({ clientX: 150, clientY: 150 } as any);
		});
		// dx = 150 - 100 = 50, dy = 150 - 100 = 50
		// offset = 0 + 50 = 50. Clamped to range [-1000, 0] at scale 2.
		// so clamped should be 0.
		expect(state.offset).toEqual({ x: 0, y: 0 });
		expect(currentRef.current.x).toBe(0);
		expect(currentRef.current.y).toBe(0);

		act(() => {
			result.current.onMouseMove({ clientX: 50, clientY: 50 } as any);
		});
		// dx = 50 - 150 = -100, dy = 50 - 150 = -100
		// offset = 0 - 100 = -100. Clamped to range [-1000, 0].
		expect(state.offset).toEqual({ x: -100, y: -100 });
		expect(currentRef.current.x).toBe(-100);
		expect(currentRef.current.y).toBe(-100);

		act(() => {
			result.current.onMouseUp();
		});
		expect(result.current.isDragging).toBe(false);
	});

	it('should not move if not dragging', () => {
		const { result } = renderHook(() => useDrag(
			mockImage,
			2,
			getDrawDimensions,
			dispatch,
			currentRef as any,
		));
		act(() => {
			result.current.onMouseMove({ clientX: 150, clientY: 150 } as any);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should not start dragging when image is undefined', () => {
		const { result } = renderHook(() => useDrag(
			undefined,
			1,
			getDrawDimensions,
			dispatch,
			currentRef as any,
		));
		act(() => {
			result.current.onMouseDown({ clientX: 10, clientY: 10 } as any);
		});
		expect(result.current.isDragging).toBe(false);
	});

	it('should not dispatch when getDrawDimensions returns null', () => {
		const nullDims = () => null as any;
		const { result } = renderHook(() => useDrag(
			mockImage,
			1,
			nullDims,
			dispatch,
			currentRef as any,
		));
		act(() => {
			result.current.onMouseDown({ clientX: 0, clientY: 0 } as any);
		});
		act(() => {
			result.current.onMouseMove({ clientX: 5, clientY: 5 } as any);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});
});
