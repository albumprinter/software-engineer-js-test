import { render, act } from '@testing-library/react';
import React from 'react';
import { useAnimation } from '../useAnimation';
import * as movement from '../../utils/movement';

jest.mock('../../utils/movement', () => ({
	clampOffset: jest.fn((x, y) => ({ x, y })),
	getMoveRanges: jest.fn(() => ({
		minX: -100, maxX: 100, minY: -100, maxY: 100,
	})),
}));

describe('useAnimation', () => {
	let image: HTMLImageElement;
	let offset: { x: number; y: number };
	let scale: number;
	let isDragging: boolean;
	let getDrawDimensions: jest.Mock;
	let canvasRef: { current: HTMLCanvasElement | null };
	let currentRef: { current: { x: number; y: number; scale: number; opacity: number } };
	let mockCtx: any;

	beforeEach(() => {
		jest.useFakeTimers();

		image = { src: 'test' } as HTMLImageElement;
		offset = { x: 50, y: 50 };
		scale = 2;
		isDragging = false;
		getDrawDimensions = jest.fn().mockReturnValue({
			drawWidth: 200,
			drawHeight: 200,
			canvasWidth: 500,
			canvasHeight: 500,
		});

		mockCtx = {
			clearRect: jest.fn(),
			drawImage: jest.fn(),
			globalAlpha: 1,
		};

		canvasRef = {
			current: {
				getContext: jest.fn().mockReturnValue(mockCtx),
			} as unknown as HTMLCanvasElement,
		};

		currentRef = {
			current: {
				x: 0, y: 0, scale: 1, opacity: 0,
			},
		};
	});

	afterEach(() => {
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	const TestComponent = ({
		image: imageProp,
		offset: offsetProp,
		scale: scaleProp,
		isDragging: isDraggingProp,
		getDrawDimensions: getDrawDimensionsProp,
		canvasRef: canvasRefProp,
		currentRef: currentRefProp,
	}: any) => {
		useAnimation(
			imageProp,
			offsetProp,
			scaleProp,
			isDraggingProp,
			getDrawDimensionsProp,
			canvasRefProp,
			currentRefProp,
		);
		return null;
	};

	it('does nothing if no image is provided', () => {
		render(
			<TestComponent
				image={undefined}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		act(() => {
			jest.advanceTimersByTime(16);
		});

		expect(mockCtx.drawImage).not.toHaveBeenCalled();
	});

	it('starts animation and updates currentRef values', () => {
		render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		act(() => {
			jest.advanceTimersByTime(16);
		});

		// Initial: x:0, y:0, scale:1, opacity:0
		// Target: x:50, y:50, scale:2, opacity:1
		// Factor: 0.15 (ANIMATION_FACTOR), Opacity Factor: 0.1 (OPACITY_FACTOR)

		// After 1 frame:
		// scale: 1 + (2 - 1) * 0.15 = 1.15
		// opacity: 0 + (1 - 0) * 0.1 = 0.1
		// x: 0 + (50 - 0) * 0.15 = 7.5
		// y: 0 + (50 - 0) * 0.15 = 7.5

		expect(currentRef.current.scale).toBeCloseTo(1.15);
		expect(currentRef.current.opacity).toBeCloseTo(0.1);
		expect(currentRef.current.x).toBeCloseTo(7.5);
		expect(currentRef.current.y).toBeCloseTo(7.5);

		expect(mockCtx.clearRect).toHaveBeenCalled();
		expect(mockCtx.drawImage).toHaveBeenCalledWith(
			image,
			expect.any(Number),
			expect.any(Number),
			200,
			200,
		);
	});

	it('uses DRAG_FACTOR when isDragging is true', () => {
		isDragging = true;
		render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		act(() => {
			jest.advanceTimersByTime(16);
		});

		// DRAG_FACTOR is 1, so it should reach target immediately
		expect(currentRef.current.scale).toBe(scale);
		expect(currentRef.current.x).toBe(offset.x);
		expect(currentRef.current.y).toBe(offset.y);
	});

	it('stops animation when targets are reached within epsilon', () => {
		currentRef.current = {
			x: 50, y: 50, scale: 2, opacity: 1,
		};

		const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

		render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={false}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		act(() => {
			jest.runOnlyPendingTimers();
		});

		// 1 call from useEffect. Inside animate, isAnimating should be false.
		expect(rafSpy).toHaveBeenCalledTimes(1);
		rafSpy.mockRestore();
	});

	it('continues animation loop if targets are not reached', () => {
		render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

		act(() => {
			jest.advanceTimersByTime(16);
		});

		// Should have scheduled next frame
		expect(rafSpy).toHaveBeenCalled();
		rafSpy.mockRestore();
	});

	it('cancels animation on unmount', () => {
		const cancelSpy = jest.spyOn(window, 'cancelAnimationFrame');
		const { unmount } = render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		unmount();

		expect(cancelSpy).toHaveBeenCalled();
		cancelSpy.mockRestore();
	});

	it('calls clampOffset with correct ranges', () => {
		const ranges = {
			minX: -10, maxX: 10, minY: -10, maxY: 10,
		};
		(movement.getMoveRanges as jest.Mock).mockReturnValue(ranges);

		render(
			<TestComponent
				image={image}
				offset={offset}
				scale={scale}
				isDragging={isDragging}
				getDrawDimensions={getDrawDimensions}
				canvasRef={canvasRef}
				currentRef={currentRef}
			/>,
		);

		act(() => {
			jest.advanceTimersByTime(16);
		});

		expect(movement.clampOffset).toHaveBeenCalledWith(
			expect.any(Number),
			expect.any(Number),
			ranges,
		);
	});
});
