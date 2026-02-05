import { useRef, useCallback, useMemo } from 'react';

export const useLongPress = (callback: () => void, interval = 100, delay = 500) => {
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const start = useCallback((e: React.MouseEvent | React.TouchEvent) => {
		if (delayRef.current || timerRef.current) return;
		if ('button' in e && e.button !== 0) return; // Only left click

		callback(); // Execute once immediately

		delayRef.current = setTimeout(() => {
			timerRef.current = setInterval(callback, interval);
		}, delay);
	}, [callback, interval, delay]);

	const stop = useCallback(() => {
		if (delayRef.current) {
			clearTimeout(delayRef.current);
			delayRef.current = null;
		}
		if (timerRef.current) {
			clearInterval(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	return useMemo(() => ({
		onMouseDown: start,
		onMouseUp: stop,
		onMouseLeave: stop,
		onTouchStart: start,
		onTouchEnd: stop,
		onClick: (e: React.MouseEvent | React.KeyboardEvent) => {
			if ('detail' in e && e.detail === 0) {
				// Likely a keyboard click (Enter/Space)
				callback();
			}
		},
	}), [start, stop, callback]);
};
