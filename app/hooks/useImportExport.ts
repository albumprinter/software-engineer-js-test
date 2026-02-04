/* eslint-disable no-mixed-spaces-and-tabs */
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
	setError: (msg: string) => void,
) => {
	const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const { files } = e.target;
		if (!files) return;

		const processFile = (file: File) => {
			const reader = new FileReader();
			reader.onload = () => {
				const img = new Image();
				img.src = reader.result as string;
				img.onload = () => {
 				isImportingRef.current = false;
					setImage(img);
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
	}, [setImage, setPhotoId, isImportingRef]);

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
				if (!data.canvas || !data.canvas.photo) {
					throw new Error('Invalid JSON format');
				}
				const { photo } = data.canvas;

				const img = new Image();
				img.src = photo.src.startsWith('data:') ? photo.src : `data:image/jpeg;base64,${photo.src}`;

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

 					currentRef.current = {
							x: importedOffset.x,
							y: importedOffset.y,
							scale: importedScale,
							opacity: 0,
						};
					}
				};
			} catch (err) {
				setError('Failed to import JSON: Invalid format');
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
