import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { PhotoEditorMain } from './main';
import { usePhotoEditorState, usePhotoEditorActions } from '../../context/context';
import { MOVE } from '../../constants';

jest.mock('../../context/context');
jest.mock('../../hooks/useLongPress', () => ({
	useLongPress: (callback: any) => ({ onClick: callback }),
}));

describe('PhotoEditorMain', () => {
	const mockState = {
		image: null,
		scale: 1,
		canvasRef: { current: null },
		isDefaultView: true,
		possible: {
			canUp: true, canDown: true, canLeft: true, canRight: true,
		},
	};
	const mockActions = {
		onMouseDown: jest.fn(),
		onMouseMove: jest.fn(),
		onMouseUp: jest.fn(),
		move: jest.fn(),
		changeScale: jest.fn(),
		resetView: jest.fn(),
	};

	beforeEach(() => {
		jest.clearAllMocks();
		(usePhotoEditorState as jest.Mock).mockReturnValue(mockState);
		(usePhotoEditorActions as jest.Mock).mockReturnValue(mockActions);
	});

	it('renders zoom buttons', () => {
		const { getByTestId } = render(<PhotoEditorMain />);
		expect(getByTestId('zoom-in-button')).toBeInTheDocument();
		expect(getByTestId('zoom-out-button')).toBeInTheDocument();
	});

	it('disables zoom-in button when image is missing', () => {
		(usePhotoEditorState as jest.Mock).mockReturnValue({
			...mockState,
			image: null,
		});
		const { getByTestId } = render(<PhotoEditorMain />);
		expect(getByTestId('zoom-in-button')).toBeDisabled();
	});

	it('renders movement buttons', () => {
		const { getByTestId } = render(<PhotoEditorMain />);
		expect(getByTestId('move-up-button')).toBeInTheDocument();
		expect(getByTestId('move-down-button')).toBeInTheDocument();
		expect(getByTestId('move-left-button')).toBeInTheDocument();
		expect(getByTestId('move-right-button')).toBeInTheDocument();
	});

	it('renders canvas with a11y attributes', () => {
		const { getByTestId } = render(<PhotoEditorMain />);
		const canvas = getByTestId('photo-editor-canvas');
		expect(canvas).toBeInTheDocument();
		expect(canvas).toHaveAttribute('aria-label', 'Photo editor canvas');
	});

	it('calls changeScale when zoom buttons are clicked', () => {
		(usePhotoEditorState as jest.Mock).mockReturnValue({
			...mockState,
			image: {},
			scale: 2,
		});
		const { getByTestId } = render(<PhotoEditorMain />);

		fireEvent.click(getByTestId('zoom-in-button'));
		expect(mockActions.changeScale).toHaveBeenCalledWith(0.1);

		fireEvent.click(getByTestId('zoom-out-button'));
		expect(mockActions.changeScale).toHaveBeenCalledWith(-0.1);
	});

	it('calls move when movement buttons are clicked', () => {
		(usePhotoEditorState as jest.Mock).mockReturnValue({
			...mockState,
			image: {},
		});
		const { getByTestId } = render(<PhotoEditorMain />);

		getByTestId('move-up-button').click();
		expect(mockActions.move).toHaveBeenCalledWith(0, -MOVE);

		getByTestId('move-down-button').click();
		expect(mockActions.move).toHaveBeenCalledWith(0, MOVE);

		getByTestId('move-left-button').click();
		expect(mockActions.move).toHaveBeenCalledWith(-MOVE, 0);

		getByTestId('move-right-button').click();
		expect(mockActions.move).toHaveBeenCalledWith(MOVE, 0);
	});

	it('calls resetView when reset button is clicked', () => {
		(usePhotoEditorState as jest.Mock).mockReturnValue({
			...mockState,
			image: {},
			isDefaultView: false,
		});
		const { getByTestId } = render(<PhotoEditorMain />);

		getByTestId('reset-view-button').click();
		expect(mockActions.resetView).toHaveBeenCalled();
	});

	it('calls mouse events on canvas', () => {
		const { getByTestId } = render(<PhotoEditorMain />);
		const canvas = getByTestId('photo-editor-canvas');

		fireEvent.mouseDown(canvas);
		expect(mockActions.onMouseDown).toHaveBeenCalled();

		fireEvent.mouseMove(canvas);
		expect(mockActions.onMouseMove).toHaveBeenCalled();

		fireEvent.mouseUp(canvas);
		expect(mockActions.onMouseUp).toHaveBeenCalled();

		fireEvent.mouseLeave(canvas);
		expect(mockActions.onMouseUp).toHaveBeenCalled();
	});
});
