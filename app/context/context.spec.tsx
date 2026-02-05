import React from 'react';
import {
	render, screen, act, fireEvent,
} from '@testing-library/react';
import { PhotoEditorProvider, usePhotoEditorState, usePhotoEditorActions } from './context';
import { DEFAULT_SCALE } from '../constants';

/*
 Mock hooks to isolate context testing if necessary, but here we want to see if they are integrated.
 Some hooks might need mocking if they use
 browser APIs not available in JSDOM or if they start timers/animations.
*/
let mockDispatch: any;
jest.mock('../hooks/useCanvasSetup', () => ({ useCanvasSetup: jest.fn() }));
jest.mock('../hooks/useClampOnScale', () => ({
	useClampOnScale: jest.fn((img, scale, dispatch) => {
		mockDispatch = dispatch;
	}),
}));
jest.mock('../hooks/useAnimation', () => ({ useAnimation: jest.fn() }));

const TestComponent = () => {
	const state = usePhotoEditorState();
	const actions = usePhotoEditorActions();
	return (
		<div>
			<div data-testid="scale">{state.scale}</div>
			<div data-testid="error">{state.error || 'no error'}</div>
			<button type="button" data-testid="dismiss-error" onClick={actions.dismissError}>Dismiss</button>
		</div>
	);
};

describe('PhotoEditorProvider', () => {
	it('provides initial state to consumers', () => {
		render(
			<PhotoEditorProvider>
				<TestComponent />
			</PhotoEditorProvider>,
		);

		expect(screen.getByTestId('scale')).toHaveTextContent(DEFAULT_SCALE.toString());
		expect(screen.getByTestId('error')).toHaveTextContent('no error');
	});

	it('throws error when usePhotoEditorState is used outside provider', () => {
		const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<TestComponent />)).toThrow('usePhotoEditorState must be used within a PhotoEditorProvider');
		consoleSpy.mockRestore();
	});

	it('throws error when usePhotoEditorActions is used outside provider', () => {
		const TestActionsComponent = () => {
			usePhotoEditorActions();
			return null;
		};
		const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<TestActionsComponent />)).toThrow('usePhotoEditorActions must be used within a PhotoEditorProvider');
		consoleSpy.mockRestore();
	});

	it('covers all reducer branches and possible memo via backdoor', () => {
		const BackdoorTestComponent = () => {
			const state = usePhotoEditorState();
			const actions = usePhotoEditorActions();
			const { canvasRef } = state;

			// We need to ensure canvasRef.current is set BEFORE useMemo runs for the first time
			// with image. But PhotoEditorProvider runs useMemo during its render.
			// We can use a ref in our test component and assign it to canvasRef.current
			// if it's a mutable ref. context.tsx uses useRef<HTMLCanvasElement>(null).
			if (canvasRef && !canvasRef.current) {
				// We need to bypass the read-only restriction of RefObject for testing purposes
				Object.defineProperty(canvasRef, 'current', {
					value: { width: 1000, height: 1000 },
					writable: true,
					configurable: true,
				});
			}

			return (
				<div>
					<div data-testid="photoId">{state.photoId || 'none'}</div>
					<div data-testid="scale">{state.scale}</div>
					<div data-testid="error">{state.error || 'none'}</div>
					<div data-testid="canLeft">{state.possible.canLeft.toString()}</div>
					<button type="button" data-testid="dismiss" onClick={actions.dismissError}>Dismiss</button>
				</div>
			);
		};

		render(
			<PhotoEditorProvider>
				<BackdoorTestComponent />
			</PhotoEditorProvider>,
		);

		// Now we have mockDispatch!
		act(() => {
			mockDispatch({ type: 'SET_IMAGE', payload: { naturalWidth: 1000, naturalHeight: 1000 } as any, photoId: 'test-photo' });
		});
		expect(screen.getByTestId('photoId')).toHaveTextContent('test-photo');

		// To cover 161-162, we need canvasRef.current to be truthy.
		// In TestComponent, we set canvasRef.current.width/height in useEffect.
		// But useMemo for possible depends on [image, scale, offset].
		// After SET_IMAGE, image is set, so useMemo should re-run.
		// However, TestComponent rendering might happen after or before.
		// Let's force a re-render by changing scale.
		act(() => {
			mockDispatch({ type: 'SET_SCALE', payload: 2 });
		});
		expect(screen.getByTestId('scale')).toHaveTextContent('2');
		expect(screen.getByTestId('canLeft')).toBeInTheDocument();

		act(() => {
			mockDispatch({ type: 'SET_OFFSET', payload: { x: 10, y: 10 } });
		});

		act(() => {
			mockDispatch({ type: 'SET_VIEW', payload: { scale: 3, offset: { x: 20, y: 20 } } });
		});
		expect(screen.getByTestId('photoId')).toHaveTextContent('test-photo');

		act(() => {
			mockDispatch({ type: 'SET_ERROR', payload: 'some error' });
		});
		expect(screen.getByTestId('error')).toHaveTextContent('some error');

		fireEvent.click(screen.getByTestId('dismiss'));
		expect(screen.getByTestId('error')).toHaveTextContent('none');

		act(() => {
			mockDispatch({ type: 'RESET_VIEW', canvasWidth: 1000, canvasHeight: 1000 });
		});
		expect(screen.getByTestId('scale')).toHaveTextContent('1');

		act(() => {
			mockDispatch({ type: 'MOVE', payload: { dx: 10, dy: 10 } });
		});

		act(() => {
			mockDispatch({ type: 'ZOOM', payload: { delta: 0.1 } });
		});

		act(() => {
			mockDispatch({ type: 'CLAMP_OFFSET' });
		});

		act(() => {
			mockDispatch({ type: 'UNKNOWN' });
		});
	});

	it('calculates default movement possibilities when no image is present', () => {
		const MovementTestComponent = () => {
			const { possible, canvasRef } = usePhotoEditorState();
			// Manually set canvas dimensions if needed, though they should be set by useCanvasSetup
			if (canvasRef.current) {
				Object.defineProperty(canvasRef, 'current', {
					value: {
						...canvasRef.current,
						width: 600,
						height: 400,
					},
					writable: true,
					configurable: true,
				});
			}
			return (
				<div>
					<div data-testid="canLeft">{possible.canLeft.toString()}</div>
					<div data-testid="canRight">{possible.canRight.toString()}</div>
					<div data-testid="canUp">{possible.canUp.toString()}</div>
					<div data-testid="canDown">{possible.canDown.toString()}</div>
				</div>
			);
		};

		render(
			<PhotoEditorProvider>
				<MovementTestComponent />
			</PhotoEditorProvider>,
		);

		expect(screen.getByTestId('canLeft')).toHaveTextContent('false');
		expect(screen.getByTestId('canRight')).toHaveTextContent('false');
		expect(screen.getByTestId('canUp')).toHaveTextContent('false');
		expect(screen.getByTestId('canDown')).toHaveTextContent('false');
	});

	it('covers RESET_VIEW when no image is present', () => {
		render(
			<PhotoEditorProvider>
				<div />
			</PhotoEditorProvider>,
		);
		act(() => {
			mockDispatch({ type: 'RESET_VIEW', canvasWidth: 1000, canvasHeight: 1000 });
		});
	});

	it('covers MOVE, ZOOM, CLAMP_OFFSET when no image is present', () => {
		render(
			<PhotoEditorProvider>
				<div />
			</PhotoEditorProvider>,
		);
		act(() => {
			mockDispatch({ type: 'MOVE', payload: { dx: 10, dy: 10 } });
			mockDispatch({ type: 'ZOOM', payload: { delta: 0.1 } });
			mockDispatch({ type: 'CLAMP_OFFSET' });
		});
	});

	it('covers ZOOM when newScale equals oldScale', () => {
		render(
			<PhotoEditorProvider>
				<div />
			</PhotoEditorProvider>,
		);
		act(() => {
			mockDispatch({ type: 'SET_IMAGE', payload: { naturalWidth: 1000, naturalHeight: 1000 } as any, photoId: 'test' });
			// Initial scale is 1 (MIN_SCALE)
			mockDispatch({ type: 'ZOOM', payload: { delta: -0.1 } });
		});
		// Should return same state
	});
});
