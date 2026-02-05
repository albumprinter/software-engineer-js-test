import { render } from '@testing-library/react';
import React from 'react';
import { useImageInit } from '../useImageInit';

describe('useImageInit', () => {
	let dispatch: jest.Mock;
	let currentRef: any;
	let isImportingRef: any;
	let getDrawDimensions: jest.Mock;

	const TestComponent = ({ image }: any) => {
		useImageInit(image, getDrawDimensions, dispatch, currentRef, isImportingRef);
		return null;
	};

	beforeEach(() => {
		dispatch = jest.fn();
		currentRef = {
			current: {
				x: 0, y: 0, scale: 1, opacity: 0,
			},
		};
		isImportingRef = { current: false };
		getDrawDimensions = jest.fn();
	});

	it('does nothing if no image', () => {
		render(<TestComponent image={undefined} />);
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('skips init if isImporting is true', () => {
		const image = { src: 'test' } as any;
		isImportingRef.current = true;
		render(<TestComponent image={image} />);
		expect(isImportingRef.current).toBe(false);
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('dispatches initial state when image is provided', () => {
		const image = { src: 'test' } as any;
		getDrawDimensions.mockReturnValue({
			drawWidth: 800,
			drawHeight: 600,
			canvasWidth: 1000,
			canvasHeight: 800,
		});

		render(<TestComponent image={image} />);

		expect(dispatch).toHaveBeenCalled();
		const updateFn = dispatch.mock.calls[0][0];
		const initialState = { scale: 2, offset: { x: 0, y: 0 } };
		const result = updateFn(initialState);

		expect(result.scale).toBe(1);
		expect(result.offset).toEqual({ x: 100, y: 100 });
		expect(currentRef.current).toEqual({
			x: 100, y: 100, scale: 1, opacity: 0,
		});
	});

	it('returns state if dims are null', () => {
		const image = { src: 'test' } as any;
		getDrawDimensions.mockReturnValue(null);

		render(<TestComponent image={image} />);

		const updateFn = dispatch.mock.calls[0][0];
		const state = { some: 'state' };
		expect(updateFn(state)).toBe(state);
	});
});
