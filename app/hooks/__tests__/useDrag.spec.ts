import { renderHook, act } from '@testing-library/react';
import { useDrag } from '../useDrag';

describe('useDrag', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return dragging state and handlers', () => {
		const { result } = renderHook(() => useDrag(mockImage, dispatch));
		expect(result.current.isDragging).toBe(false);
		expect(typeof result.current.onMouseDown).toBe('function');
		expect(typeof result.current.onMouseMove).toBe('function');
		expect(typeof result.current.onMouseUp).toBe('function');
	});

	it('should set isDragging on mouse down', () => {
		const { result } = renderHook(() => useDrag(mockImage, dispatch));
		act(() => {
			result.current.onMouseDown({ clientX: 10, clientY: 10 } as any);
		});
		expect(result.current.isDragging).toBe(true);
	});

	it('should dispatch MOVE on mouse move when dragging', () => {
		const { result } = renderHook(() => useDrag(mockImage, dispatch));
		act(() => {
			result.current.onMouseDown({ clientX: 10, clientY: 10 } as any);
		});
		act(() => {
			result.current.onMouseMove({ clientX: 20, clientY: 25 } as any);
		});
		expect(dispatch).toHaveBeenCalledWith({ type: 'MOVE', payload: { dx: 10, dy: 15 } });
	});

	it('should not dispatch if not dragging', () => {
		const { result } = renderHook(() => useDrag(mockImage, dispatch));
		act(() => {
			result.current.onMouseMove({ clientX: 20, clientY: 25 } as any);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should do nothing on mouse down if no image', () => {
		const { result } = renderHook(() => useDrag(undefined, dispatch));
		act(() => {
			result.current.onMouseDown({ clientX: 10, clientY: 10 } as any);
		});
		expect(result.current.isDragging).toBe(false);
	});

	it('should do nothing on mouse move if no image', () => {
		const { result } = renderHook(() => useDrag(undefined, dispatch));
		// Even if we somehow could set isDragging to true
		// (we can't via public API if image is undefined,
		// but let's assume it was already true and image became undefined)
		act(() => {
			result.current.onMouseMove({ clientX: 20, clientY: 25 } as any);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should reset isDragging on mouse up', () => {
		const { result } = renderHook(() => useDrag(mockImage, dispatch));
		act(() => {
			result.current.onMouseDown({ clientX: 10, clientY: 10 } as any);
		});
		expect(result.current.isDragging).toBe(true);
		act(() => {
			result.current.onMouseUp();
		});
		expect(result.current.isDragging).toBe(false);
	});
});
