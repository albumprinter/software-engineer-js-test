import { render } from '@testing-library/react';
import React, { useRef } from 'react';
import { useCanvasSetup } from '../useCanvasSetup';
import { CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, PPI } from '../../constants';

describe('useCanvasSetup', () => {
	const TestComponent = () => {
		const canvasRef = useRef<HTMLCanvasElement>(null);
		useCanvasSetup(canvasRef);
		return <canvas ref={canvasRef} data-testid="canvas" />;
	};

	it('sets canvas dimensions', () => {
		const { getByTestId } = render(<TestComponent />);
		const canvas = getByTestId('canvas') as HTMLCanvasElement;

		expect(canvas.width).toBe(CANVAS_WIDTH_INCHES * PPI);
		expect(canvas.height).toBe(CANVAS_HEIGHT_INCHES * PPI);
	});
});
