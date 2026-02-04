import React, { useState, useEffect, useRef } from 'react';
import './photo-editor.scss';

const CANVAS_WIDTH_INCHES = 15;
const CANVAS_HEIGHT_INCHES = 10;
const PPI = 40;

export const PhotoEditor = () => {
	const [image, setImage] = useState<HTMLImageElement>();
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (canvasRef.current) {
			const canvas = canvasRef.current;
			canvas.width = CANVAS_WIDTH_INCHES * PPI;
			canvas.height = CANVAS_HEIGHT_INCHES * PPI;
		}
	}, []);

	useEffect(() => {
		if (image && canvasRef.current) {
			const canvas = canvasRef.current;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;

			const canvasWidth = canvas.width;
			const canvasHeight = canvas.height;
			const imgWidth = image.naturalWidth;
			const imgHeight = image.naturalHeight;

			const canvasAspect = canvasWidth / canvasHeight;
			const imgAspect = imgWidth / imgHeight;

			let drawWidth: number;
			let drawHeight: number;
			let offsetX = 0;
			let offsetY = 0;

			if (imgAspect > canvasAspect) {
				// Image is wider than canvas (landscape or just wider aspect)
				drawHeight = canvasHeight;
				drawWidth = imgWidth * (canvasHeight / imgHeight);
				offsetX = (canvasWidth - drawWidth) / 2;
			} else {
				// Image is taller than canvas (portrait or just taller aspect)
				drawWidth = canvasWidth;
				drawHeight = imgHeight * (canvasWidth / imgWidth);
				offsetY = (canvasHeight - drawHeight) / 2;
			}

			ctx.clearRect(0, 0, canvasWidth, canvasHeight);
			ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
		}
	}, [image]);

	const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		// get all selected Files
		const files = e.target.files as FileList;

		const processFile = (file: File) => {
			// read Image contents from file
			const reader = new FileReader();
			reader.onload = () => {
				// create HTMLImageElement holding image data
				const img = new Image();
				img.src = reader.result as string;
				img.onload = () => setImage(img);
			};
			reader.readAsDataURL(file);
		};

		for (let i = 0; i < files.length; i += 1) {
			const file = files[i];
			// check if file is valid Image (just a MIME check)
			switch (file.type) {
				case 'image/jpeg':
				case 'image/png':
				case 'image/gif': {
					processFile(file);
					// process just one file
					return;
				}
				default:
					break;
			}
		}
	};

	return (
		<div className="photo-editor">
			<div className="photo-editor__header">
				<h1 className="photo-editor__title">Photo Editor</h1>
				<label htmlFor="fileSelector" className="photo-editor__upload-label">
					Upload Image
					<input
						type="file"
						id="fileSelector"
						className="photo-editor__upload-input"
						onChange={handlePhotoUpload}
					/>
				</label>
			</div>
			<div className="photo-editor__canvas-container">
				<div className="photo-editor__canvas-badge">
					{CANVAS_WIDTH_INCHES}
					”x
					{CANVAS_HEIGHT_INCHES}
					”
				</div>
				<canvas ref={canvasRef} className="photo-editor__canvas" />
			</div>
		</div>
	);
};
