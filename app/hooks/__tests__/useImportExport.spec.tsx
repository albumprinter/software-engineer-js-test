import { render, act, fireEvent } from '@testing-library/react';
import React from 'react';
import { useImportExport } from '../useImportExport';

describe('useImportExport', () => {
	let dispatch: jest.Mock;
	let currentRef: any;
	let isImportingRef: any;
	let getDrawDimensions: jest.Mock;
	const image = { src: 'data:image/jpeg;base64,abc' } as any;

	const TestComponent = ({ img, photoId }: any) => {
		const { handlePhotoUpload, handleExport, handleImport } = useImportExport(
			img,
			1,
			{ x: 0, y: 0 },
			getDrawDimensions,
			dispatch,
			currentRef,
			isImportingRef,
			photoId,
		);
		return (
			<div>
				<input data-testid="upload" type="file" onChange={handlePhotoUpload} />
				<input data-testid="import" type="file" onChange={handleImport} />
				<button type="button" data-testid="export" onClick={handleExport}>Export</button>
			</div>
		);
	};

	beforeEach(() => {
		dispatch = jest.fn();
		currentRef = {
			current: {
				x: 0, y: 0, scale: 1, opacity: 0,
			},
		};
		isImportingRef = { current: false };
		getDrawDimensions = jest.fn().mockReturnValue({
			drawWidth: 400, drawHeight: 400, canvasWidth: 600, canvasHeight: 400,
		});
		// Mock URL and Blob
		(global as any).URL.createObjectURL = jest.fn(() => 'blob:url');
		(global as any).URL.revokeObjectURL = jest.fn();
		// Mock HTMLAnchorElement
		const originalCreateElement = document.createElement.bind(document);
		jest.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
			if (tagName === 'a') {
				const a = originalCreateElement('a');
				jest.spyOn(a, 'click').mockImplementation(() => {});
				return a;
			}
			return originalCreateElement(tagName);
		});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('handleExport does nothing if no image', () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		fireEvent.click(getByTestId('export'));
		expect(URL.createObjectURL).not.toHaveBeenCalled();
	});

	it('handleExport creates and clicks a download link', () => {
		const { getByTestId } = render(<TestComponent img={image} photoId="test-id" />);
		const appendSpy = jest.spyOn(document.body, 'appendChild');
		fireEvent.click(getByTestId('export'));

		expect(URL.createObjectURL).toHaveBeenCalled();
		expect(appendSpy).toHaveBeenCalled();
	});

	it('handlePhotoUpload processes image files', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const file = new File([''], 'test.png', { type: 'image/png' });

		// Mock FileReader
		const mockReader = {
			readAsDataURL: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: 'data:image/png;base64,abc',
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		// Mock Image
		const mockImage = {
			onload: null as any,
			onerror: null as any,
			set src(_val: string) {
				setTimeout(() => this.onload(), 0);
			},
		};
		(window as any).Image = jest.fn(() => mockImage);

		fireEvent.change(getByTestId('upload'), { target: { files: [file] } });

		await act(async () => {
			await new Promise((resolve) => { setTimeout(resolve, 10); });
		});

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_IMAGE', payload: expect.anything(), photoId: 'test.png' });
	});

	it('handleImport processes JSON files', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const json = JSON.stringify({
			canvas: {
				width: 15,
				height: 10,
				photo: {
					id: 'imported',
					src: 'abc',
					width: 10,
					height: 10,
					x: 1,
					y: 1,
				},
			},
		});
		const file = new File([json], 'test.json', { type: 'application/json' });

		// Mock FileReader
		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: json,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		// Mock Image
		const mockImage = {
			onload: null as any,
			onerror: null as any,
			set src(_val: string) {
				setTimeout(() => this.onload(), 0);
			},
		};
		(window as any).Image = jest.fn(() => mockImage);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		await act(async () => {
			await new Promise((resolve) => { setTimeout(resolve, 10); });
		});

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_IMAGE', payload: expect.anything(), photoId: 'imported' });
		expect(isImportingRef.current).toBe(true);
	});

	it('handleImport handles incorrect field types', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const json = JSON.stringify({
			canvas: {
				width: '15', // Should be number
				height: 10,
				photo: {
					id: 'imported',
					src: 'abc',
					width: 10,
					height: 10,
					x: 1,
					y: 1,
				},
			},
		});
		const file = new File([json], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: json,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: expect.stringContaining('Invalid JSON format') });
	});

	it('handleImport handles image load error', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const json = JSON.stringify({
			canvas: {
				width: 15,
				height: 10,
				photo: {
					id: 'imported',
					src: 'abc',
					width: 10,
					height: 10,
					x: 1,
					y: 1,
				},
			},
		});
		const file = new File([json], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: json,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		const mockImage = {
			onload: null as any,
			onerror: null as any,
			set src(_val: string) {
				setTimeout(() => this.onerror(), 0);
			},
		};
		(window as any).Image = jest.fn(() => mockImage);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		await act(async () => {
			await new Promise((resolve) => { setTimeout(resolve, 10); });
		});

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: 'Failed to load image from JSON' });
	});

	it('handlePhotoUpload handles image load error', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const file = new File([''], 'test.png', { type: 'image/png' });

		const mockReader = {
			readAsDataURL: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: 'data:image/png;base64,abc',
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		const mockImage = {
			onload: null as any,
			onerror: null as any,
			set src(_val: string) {
				setTimeout(() => this.onerror(), 0);
			},
		};
		(window as any).Image = jest.fn(() => mockImage);

		fireEvent.change(getByTestId('upload'), { target: { files: [file] } });

		await act(async () => {
			await new Promise((resolve) => { setTimeout(resolve, 10); });
		});

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: 'Failed to load image: possibly corrupted file' });
	});

	it('handleImport handles invalid JSON', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const invalidJson = 'invalid';
		const file = new File([invalidJson], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: invalidJson,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: expect.stringContaining('Failed to import JSON') });
	});

	it('handleImport handles missing fields', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const json = JSON.stringify({ canvas: {} });
		const file = new File([json], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: json,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: expect.stringContaining('Invalid JSON format') });
	});

	it('handlePhotoUpload skips non-image files', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const file = new File([''], 'test.txt', { type: 'text/plain' });

		const mockReader = {
			readAsDataURL: jest.fn(),
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		fireEvent.change(getByTestId('upload'), { target: { files: [file] } });

		expect(mockReader.readAsDataURL).not.toHaveBeenCalled();
	});

	it('handlePhotoUpload handles empty files list', () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		fireEvent.change(getByTestId('upload'), { target: { files: null } });
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('handleImport handles empty files list', () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		fireEvent.change(getByTestId('import'), { target: { files: null } });
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('handleExport does nothing if getDrawDimensions returns null', () => {
		getDrawDimensions.mockReturnValue(null);
		const { getByTestId } = render(<TestComponent img={image} />);
		fireEvent.click(getByTestId('export'));
		expect(URL.createObjectURL).not.toHaveBeenCalled();
	});

	it('handleExport uses image.src directly if it does not start with data:', () => {
		const nonDataImage = { src: 'http://example.com/image.png' } as any;
		const { getByTestId } = render(<TestComponent img={nonDataImage} photoId="test-id" />);
		fireEvent.click(getByTestId('export'));
		expect(URL.createObjectURL).toHaveBeenCalled();
	});

	it('handleExport uses "photo" as default id if photoId is missing', () => {
		const { getByTestId } = render(<TestComponent img={image} photoId={undefined} />);
		fireEvent.click(getByTestId('export'));
		expect(URL.createObjectURL).toHaveBeenCalled();
	});

	it('handleImport uses photo.src directly if it starts with data:', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const json = JSON.stringify({
			canvas: {
				width: 15,
				height: 10,
				photo: {
					id: 'imported',
					src: 'data:image/png;base64,abc',
					width: 10,
					height: 10,
					x: 1,
					y: 1,
				},
			},
		});
		const file = new File([json], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: json,
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		const mockImage = {
			onload: null as any,
			onerror: null as any,
			set src(val: string) {
				expect(val).toBe('data:image/png;base64,abc');
				setTimeout(() => this.onload(), 0);
			},
		};
		(window as any).Image = jest.fn(() => mockImage);

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		await act(async () => {
			await new Promise((resolve) => { setTimeout(resolve, 10); });
		});
	});

	it('handleImport handles non-Error exception', async () => {
		const { getByTestId } = render(<TestComponent img={undefined} />);
		const file = new File(['{}'], 'test.json', { type: 'application/json' });

		const mockReader = {
			readAsText: jest.fn(function fn(this: any) {
				this.onload();
			}),
			result: '{}',
		};
		(window as any).FileReader = jest.fn(() => mockReader);

		// Force JSON.parse to throw a non-Error
		jest.spyOn(JSON, 'parse').mockImplementation(() => {
			// eslint-disable-next-line @typescript-eslint/no-throw-literal
			throw 'Non-error exception';
		});

		fireEvent.change(getByTestId('import'), { target: { files: [file] } });

		expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR', payload: expect.stringContaining('Invalid format') });
	});
});
