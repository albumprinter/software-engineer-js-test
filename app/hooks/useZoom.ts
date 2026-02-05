import { useCallback } from 'react';

export const useZoom = (
	image: HTMLImageElement | undefined,
	dispatch: React.Dispatch<any>,
) => useCallback((delta: number) => {
	if (!image) return;
	dispatch({ type: 'ZOOM', payload: { delta } });
}, [image, dispatch]);
