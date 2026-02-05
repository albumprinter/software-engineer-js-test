import { renderHook, act } from '@testing-library/react';
import { useMovement } from '../useMovement';

describe('useMovement', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return a callback', () => {
		const { result } = renderHook(() => useMovement(mockImage, dispatch));
		expect(typeof result.current).toBe('function');
	});

	it('should dispatch MOVE action', () => {
		const { result } = renderHook(() => useMovement(mockImage, dispatch));
		act(() => {
			result.current(10, 10);
		});
		expect(dispatch).toHaveBeenCalledWith({ type: 'MOVE', payload: { dx: 10, dy: 10 } });
	});

	it('should do nothing if no image', () => {
		const { result } = renderHook(() => useMovement(undefined, dispatch));
		act(() => {
			result.current(10, 10);
		});
		expect(dispatch).not.toHaveBeenCalled();
	});
});
