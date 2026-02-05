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

	it('should use default parameters', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback));

		act(() => {
			result.current.onMouseDown({ button: 0 } as any);
		});
		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			jest.advanceTimersByTime(500); // default delay
			jest.advanceTimersByTime(100); // default interval
		});
		expect(callback).toHaveBeenCalledTimes(2);
	});

	it('should ignore non-left clicks', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback));

		act(() => {
			result.current.onMouseDown({ button: 1 } as any);
		});
		expect(callback).not.toHaveBeenCalled();
	});

	it('should ignore start if already running', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback));

		act(() => {
			result.current.onMouseDown({ button: 0 } as any);
		});
		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			result.current.onMouseDown({ button: 0 } as any);
		});
		expect(callback).toHaveBeenCalledTimes(1); // Still 1
	});

	it('should handle touch events', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback));

		act(() => {
			result.current.onTouchStart({} as any);
		});
		expect(callback).toHaveBeenCalledTimes(1);

		act(() => {
			result.current.onTouchEnd();
		});

		act(() => {
			jest.advanceTimersByTime(1000);
		});
		expect(callback).toHaveBeenCalledTimes(1);
	});

	it('should ignore click with detail > 0', () => {
		const callback = jest.fn();
		const { result } = renderHook(() => useLongPress(callback));

		act(() => {
			result.current.onClick({ detail: 1 } as any);
		});
		expect(callback).not.toHaveBeenCalled();
	});
});
