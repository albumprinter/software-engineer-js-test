import { useCallback } from 'react';

export const useMovement = (
	image: HTMLImageElement | undefined,
	dispatch: React.Dispatch<any>,
) => useCallback((dx: number, dy: number) => {
	if (!image) return;
	dispatch({ type: 'MOVE', payload: { dx, dy } });
}, [image, dispatch]);
