import React from 'react';
import { render } from '@testing-library/react';
import { PhotoEditor } from './photo-editor';
import '@testing-library/jest-dom';

// Mock child components to simplify testing
jest.mock('../header/header', () => ({
	PhotoEditorHeader: () => <div data-testid="header" />,
}));
jest.mock('../main/main', () => ({
	PhotoEditorMain: () => <div data-testid="main" />,
}));

describe('PhotoEditor', () => {
	it('renders header and main components', () => {
		const { getByTestId } = render(<PhotoEditor />);
		expect(getByTestId('photo-editor')).toBeInTheDocument();
		expect(getByTestId('header')).toBeInTheDocument();
		expect(getByTestId('main')).toBeInTheDocument();
	});
});
