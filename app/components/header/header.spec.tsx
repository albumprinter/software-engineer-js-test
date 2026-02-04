import React from 'react';
import { render } from '@testing-library/react';
import { PhotoEditorHeader } from './header';
import { usePhotoEditorState, usePhotoEditorActions } from '../../context/context';
import '@testing-library/jest-dom';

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

	it('renders action buttons', () => {
		const { getByTestId } = render(<PhotoEditorHeader />);
		expect(getByTestId('import-json-button')).toBeInTheDocument();
		expect(getByTestId('upload-image-button')).toBeInTheDocument();
		expect(getByTestId('export-json-button')).toBeInTheDocument();
	});
});
