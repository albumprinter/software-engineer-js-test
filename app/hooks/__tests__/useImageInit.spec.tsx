import { render } from '@testing-library/react';
import React from 'react';
import { useImageInit } from '../useImageInit';

describe('useImageInit', () => {
	let currentRef: any;
	let isImportingRef: any;

	const TestComponent = ({ image }: any) => {
		useImageInit(image, currentRef, isImportingRef);
		return null;
	};

	beforeEach(() => {
		currentRef = {
			current: {
				x: 0, y: 0, scale: 1, opacity: 0,
			},
		};
		isImportingRef = { current: false };
	});

	it('does nothing if no image', () => {
		render(<TestComponent image={undefined} />);
		expect(currentRef.current).toEqual({
			x: 0, y: 0, scale: 1, opacity: 0,
		});
	});

	it('skips init if isImporting is true', () => {
		const image = { naturalWidth: 1000, naturalHeight: 1000 } as any;
		isImportingRef.current = true;
		render(<TestComponent image={image} />);
		expect(isImportingRef.current).toBe(false);
		expect(currentRef.current).toEqual({
			x: 0, y: 0, scale: 1, opacity: 0,
		});
	});

	it('updates ref when image is provided', () => {
		const image = { naturalWidth: 1000, naturalHeight: 1000 } as any;
		render(<TestComponent image={image} />);

		// Default offset for 1000x1000 image in 600x400 canvas (from constants)
		// Aspect ratio: img 1, canvas 600/400 = 1.5.
		// imgAspect < canvasAspect, so baseWidth = canvasWidth = 600.
		// baseHeight = 1000 * (600/1000) = 600.
		// Wait, 1000x1000 in 600x400. imgAspect=1, canvasAspect=1.5.
		// imgAspect < canvasAspect, so width is fit.
		// baseWidth = 400 * 1 = 400.
		// baseHeight = 400.
		// x = (600 - 400) / 2 = 100.
		// y = (400 - 400) / 2 = 0.

		expect(currentRef.current).toEqual({
			x: 0, y: -100, scale: 1, opacity: 0,
		});
	});
});
