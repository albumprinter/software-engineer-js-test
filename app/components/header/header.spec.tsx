import React from 'react';
import { render } from '@testing-library/react';
import { PhotoEditorHeader } from './header';
import { usePhotoEditorState, usePhotoEditorActions } from '../../context/context';

jest.mock('../../context/context');

describe('PhotoEditorHeader', () => {
	const mockState = {
		image: null,
		error: null,
	};
	const mockActions = {
		handlePhotoUpload: jest.fn(),
		handleExport: jest.fn(),
		handleImport: jest.fn(),
		dismissError: jest.fn(),
	};

	beforeEach(() => {
		(usePhotoEditorState as jest.Mock).mockReturnValue(mockState);
		(usePhotoEditorActions as jest.Mock).mockReturnValue(mockActions);
	});

	it('renders title', () => {
		const { getByTestId } = render(<PhotoEditorHeader />);
		expect(getByTestId('header-title')).toHaveTextContent('Photo Editor');
	});

	it('renders error notification when error is present', () => {
		(usePhotoEditorState as jest.Mock).mockReturnValue({ ...mockState, error: 'Some error' });
		const { getByTestId } = render(<PhotoEditorHeader />);
		expect(getByTestId('notification-message')).toHaveTextContent('Some error');
	});

	it('renders action buttons and ensures they are keyboard accessible', () => {
		const { getByTestId } = render(<PhotoEditorHeader />);
		const importInput = getByTestId('import-json-input');
		const uploadInput = getByTestId('upload-image-input');

		expect(getByTestId('import-json-button')).toBeInTheDocument();
		expect(getByTestId('upload-image-button')).toBeInTheDocument();
		expect(getByTestId('export-json-button')).toBeInTheDocument();

		// Ensure inputs are not hidden from keyboard
		expect(importInput).toBeInTheDocument();
		expect(uploadInput).toBeInTheDocument();
		expect(importInput.style.display).not.toBe('none');
		expect(uploadInput.style.display).not.toBe('none');
	});
});
