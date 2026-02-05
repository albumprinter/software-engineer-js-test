import { renderHook, act } from '@testing-library/react';
import { useLongPress } from '../useLongPress';

describe('useLongPress', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('should execute callback immediately and then at intervals after delay', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback, 100, 500));

		act(() => {
			result.current.onMouseDown({ button: 0 } as any);
		});

		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			jest.advanceTimersByTime(500);
		});
		// After 500ms delay, it starts interval, but setInterval hasn't ticked yet.
		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			jest.advanceTimersByTime(100);
		});
		expect(callback).toHaveBeenCalledTimes(2);

		act(() => {
			jest.advanceTimersByTime(200);
		});
		expect(callback).toHaveBeenCalledTimes(4);

		act(() => {
			result.current.onMouseUp();
		});

		act(() => {
			jest.advanceTimersByTime(1000);
		});
		expect(callback).toHaveBeenCalledTimes(4);
	});

	it('should stop on mouse leave', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback, 100, 500));

		act(() => {
			result.current.onMouseDown({ button: 0 } as any);
		});
		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			result.current.onMouseLeave();
		});

		act(() => {
			jest.advanceTimersByTime(1000);
		});
		expect(callback).toHaveBeenCalledTimes(1);
	});

	it('should handle keyboard click', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback, 100, 500));

		act(() => {
			result.current.onClick({ detail: 0 } as any);
		});
		expect(callback).toHaveBeenCalledTimes(1);
	});
});
