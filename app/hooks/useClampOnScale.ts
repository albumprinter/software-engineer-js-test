import { useEffect } from 'react';

export const useClampOnScale = (
	image: HTMLImageElement | undefined,
	scale: number,
	dispatch: React.Dispatch<any>,
) => {
	useEffect(() => {
		if (!image) return;
		dispatch({ type: 'CLAMP_OFFSET' });
	}, [image, scale, dispatch]);
};
