import { renderHook, act } from '@testing-library/react';
import { useZoom } from '../useZoom';

describe('useZoom', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return a callback', () => {
		const { result } = renderHook(() => useZoom(mockImage, dispatch));
		expect(typeof result.current).toBe('function');
	});

	it('should not dispatch if no image', () => {
		const { result } = renderHook(() => useZoom(undefined, dispatch));
		act(() => {
			result.current(0.1);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('should dispatch ZOOM action', () => {
		const { result } = renderHook(() => useZoom(mockImage, dispatch));
		act(() => {
			result.current(1);
		});
		expect(dispatch).toHaveBeenCalledWith({ type: 'ZOOM', payload: { delta: 1 } });
	});
});
