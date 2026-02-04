import { useCallback } from 'react';
import { CANVAS_HEIGHT_INCHES, CANVAS_WIDTH_INCHES, PPI } from '../constants';

export const useImportExport = (
	image: HTMLImageElement | undefined,
	scale: number,
	offset: { x: number; y: number },
	getDrawDimensions: (s: number, imgOverride?: HTMLImageElement) => null | {
		drawWidth: number;
		drawHeight: number;
		canvasWidth: number;
		canvasHeight: number;
	},
	setImage: (img: HTMLImageElement | undefined) => void,
	setPhotoId: (id: string | undefined) => void,
	setScale: (s: number) => void,
	setOffset: (o: { x: number; y: number }) => void,
	currentRef: React.MutableRefObject<{ x: number; y: number; scale: number; opacity: number }>,
	isImportingRef: React.MutableRefObject<boolean>,
	photoId: string | undefined,
	setError: (msg: string | null) => void,
) => {
	const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const { files } = e.target;
		if (!files) return;

		const processFile = (file: File) => {
			const reader = new FileReader();
			reader.onload = () => {
				const img = new Image();
				img.src = reader.result as string;

				img.onerror = () => {
					setError('Failed to load image: possibly corrupted file');
				};

				img.onload = () => {
					isImportingRef.current = false;
					setImage(img);
					setError(null);
				};
				setPhotoId(file.name);
			};
			reader.readAsDataURL(file);
		};

		for (let i = 0; i < files.length; i += 1) {
			const file = files[i];
			if (['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
				processFile(file);
				break;
			}
		}

		// Clear value to allow uploading the same file again
		e.target.value = '';
	}, [setPhotoId, setError, isImportingRef, setImage]);

	const handleExport = useCallback(() => {
		if (!image) return;
		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const dataUrl = image.src;
		const base64 = dataUrl.startsWith('data:') ? dataUrl.split(',')[1] : dataUrl;
		const exportData = {
			canvas: {
				width: CANVAS_WIDTH_INCHES,
				height: CANVAS_HEIGHT_INCHES,
				photo: {
					id: photoId || 'photo',
					src: base64,
					width: +(dims.drawWidth / PPI).toFixed(4),
					height: +(dims.drawHeight / PPI).toFixed(4),
					x: +(offset.x / PPI).toFixed(4),
					y: +(offset.y / PPI).toFixed(4),
				},
			},
		};
		const json = JSON.stringify(exportData, null, 2);
		const blob = new Blob([json], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.body.appendChild(document.createElement('a'));
		a.href = url;
		a.download = 'print-description.json';
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
	}, [image, scale, offset, getDrawDimensions, photoId]);

	const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = () => {
			try {
				const data = JSON.parse(reader.result as string);

				// Strict JSON validation
				if (
					!data?.canvas
					|| typeof data.canvas.width !== 'number'
					|| typeof data.canvas.height !== 'number'
					|| !data.canvas.photo
					|| typeof data.canvas.photo.id !== 'string'
					|| typeof data.canvas.photo.src !== 'string'
					|| typeof data.canvas.photo.width !== 'number'
					|| typeof data.canvas.photo.height !== 'number'
					|| typeof data.canvas.photo.x !== 'number'
					|| typeof data.canvas.photo.y !== 'number'
				) {
					throw new Error('Invalid JSON format: missing or incorrect field types');
				}

				const { photo } = data.canvas;

				const img = new Image();
				img.src = photo.src.startsWith('data:') ? photo.src : `data:image/jpeg;base64,${photo.src}`;

				img.onerror = () => {
					setError('Failed to load image from JSON');
				};

				img.onload = () => {
					const dimsBase = getDrawDimensions(1, img);
					if (dimsBase) {
						const importedScale = (photo.width * PPI) / dimsBase.drawWidth;
						const importedOffset = {
							x: photo.x * PPI,
							y: photo.y * PPI,
						};

						isImportingRef.current = true;
						setImage(img);
						setPhotoId(photo.id);
						setScale(importedScale);
						setOffset(importedOffset);
						setError(null);

						currentRef.current = {
							x: importedOffset.x,
							y: importedOffset.y,
							scale: importedScale,
							opacity: 0,
						};
					}
				};
			} catch (err) {
				const message = err instanceof Error ? err.message : 'Invalid format';
				setError(`Failed to import JSON: ${message}`);
				// eslint-disable-next-line no-console
				console.error(err);
			}
		};
		reader.readAsText(file);

		e.target.value = '';
	}, [
		getDrawDimensions,
		setImage,
		setPhotoId,
		setScale,
		setOffset,
		isImportingRef,
		currentRef,
		setError,
	]);

	return { handlePhotoUpload, handleExport, handleImport };
};
