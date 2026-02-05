import { renderHook } from '@testing-library/react';
import { useDrawDimensions } from '../useDrawDimensions';

describe('useDrawDimensions', () => {
	const makeImage = (w: number, h: number) => (
		{ naturalWidth: w, naturalHeight: h } as any as HTMLImageElement
	);

	it('returns null if no image', () => {
		const canvasRef = { current: document.createElement('canvas') } as React.RefObject<HTMLCanvasElement>;
		const { result } = renderHook(() => useDrawDimensions(undefined, canvasRef));
		expect(result.current(1)).toBeNull();
	});

	it('returns null if no canvasRef.current', () => {
		const canvasRef = { current: null } as React.RefObject<HTMLCanvasElement>;
		const img = makeImage(1000, 500);
		const { result } = renderHook(() => useDrawDimensions(img, canvasRef));
		expect(result.current(1)).toBeNull();
	});

	it('computes dimensions when image and canvas are present (wider image)', () => {
		const canvas = document.createElement('canvas');
		canvas.width = 800;
		canvas.height = 600;
		const canvasRef = { current: canvas } as React.RefObject<HTMLCanvasElement>;
		const img = makeImage(1200, 600); // aspect 2, canvas aspect 1.333 -> image wider branch
		const { result } = renderHook(() => useDrawDimensions(img, canvasRef));
		const dims = result.current(1);
		expect(dims).not.toBeNull();
		// In wider branch: baseHeight = canvasHeight (600),
		// baseWidth = imgWidth * (ch/ih) = 1200 * (600/600) = 1200
		expect(dims!.drawWidth).toBe(1200);
		expect(dims!.drawHeight).toBe(600);
		// Scale 2
		const dims2 = result.current(2);
		expect(dims2!.drawWidth).toBe(2400);
		expect(dims2!.drawHeight).toBe(1200);
	});

	it('computes dimensions when image is taller/narrower (taller image branch)', () => {
		const canvas = document.createElement('canvas');
		canvas.width = 800;
		canvas.height = 600;
		const canvasRef = { current: canvas } as React.RefObject<HTMLCanvasElement>;
		const img = makeImage(600, 1200); // aspect 0.5 < 1.333 -> else branch
		const { result } = renderHook(() => useDrawDimensions(img, canvasRef));
		const dims = result.current(1);
		// Else branch: baseWidth = canvasWidth (800),
		// baseHeight = imgHeight * (cw/iw) = 1200 * (800/600) = 1600
		expect(dims!.drawWidth).toBe(800);
		expect(dims!.drawHeight).toBe(1600);
	});
});
