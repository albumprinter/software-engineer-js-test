import React, {
	useState, useEffect, useRef, useCallback, useMemo,
} from 'react';
import './photo-editor.scss';
import { clampOffset, getMovePossibilities, getMoveRanges } from '@app/utils/movement';
import {
	CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, PPI, NUDGE,
} from '@app/constants';
import {
	IconUpload, IconExport, IconImport, IconZoomIn, IconZoomOut,
	IconArrowUp, IconArrowDown, IconArrowLeft, IconArrowRight, IconReset,
} from './icons';

export const PhotoEditor = () => {
	const [image, setImage] = useState<HTMLImageElement>();
	const [photoId, setPhotoId] = useState<string>();
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	const [scale, setScale] = useState(1);
	const [isDragging, setIsDragging] = useState(false);
	const dragStart = useRef({ x: 0, y: 0 });
	const isImporting = useRef(false);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	const current = useRef({
		x: 0, y: 0, scale: 1, opacity: 0,
	});

	const getDrawDimensions = useCallback((s: number, imgOverride?: HTMLImageElement) => {
		const img = imgOverride || image;
		if (!img || !canvasRef.current) return null;
		const canvas = canvasRef.current;
		const canvasWidth = canvas.width;
		const canvasHeight = canvas.height;
		const imgWidth = img.naturalWidth;
		const imgHeight = img.naturalHeight;

		const canvasAspect = canvasWidth / canvasHeight;
		const imgAspect = imgWidth / imgHeight;

		let baseWidth: number;
		let baseHeight: number;

		if (imgAspect > canvasAspect) {
			baseHeight = canvasHeight;
			baseWidth = imgWidth * (canvasHeight / imgHeight);
		} else {
			baseWidth = canvasWidth;
			baseHeight = imgHeight * (canvasWidth / imgWidth);
		}

		return {
			drawWidth: baseWidth * s,
			drawHeight: baseHeight * s,
			canvasWidth,
			canvasHeight,
		};
	}, [image]);

	useEffect(() => {
		if (canvasRef.current) {
			const canvas = canvasRef.current;
			canvas.width = CANVAS_WIDTH_INCHES * PPI;
			canvas.height = CANVAS_HEIGHT_INCHES * PPI;
		}
	}, []);

	useEffect(() => {
		if (image && canvasRef.current) {
			if (isImporting.current) {
				isImporting.current = false;
				return;
			}
			setScale(1);
			const dims = getDrawDimensions(1);
			if (dims) {
				const initialOffset = {
					x: (dims.canvasWidth - dims.drawWidth) / 2,
					y: (dims.canvasHeight - dims.drawHeight) / 2,
				};
				setOffset(initialOffset);
				current.current = {
					...initialOffset,
					scale: 1,
					opacity: 0,
				};
			}
		}
	}, [image, getDrawDimensions]);

	useEffect(() => {
		if (image) {
			const dims = getDrawDimensions(scale);
			if (!dims) return;
			const ranges = getMoveRanges(
				dims.canvasWidth,
				dims.canvasHeight,
				dims.drawWidth,
				dims.drawHeight,
			);
			setOffset((prev) => clampOffset(prev.x, prev.y, ranges));
		}
	}, [getDrawDimensions, image, scale]);

	useEffect(() => {
		let rafId: number;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext('2d');

		const animate = () => {
			if (!image || !ctx || !canvas) return;

			const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;
			const factor = isDragging ? 1 : 0.15;

			current.current.scale = lerp(current.current.scale, scale, factor);
			current.current.opacity = lerp(current.current.opacity, 1, 0.1);

			const dims = getDrawDimensions(current.current.scale);
			if (dims) {
				const currentRanges = getMoveRanges(
					dims.canvasWidth,
					dims.canvasHeight,
					dims.drawWidth,
					dims.drawHeight,
				);
				const nextX = lerp(current.current.x, offset.x, factor);
				const nextY = lerp(current.current.y, offset.y, factor);
				const clamped = clampOffset(nextX, nextY, currentRanges);

				current.current.x = clamped.x;
				current.current.y = clamped.y;

				ctx.clearRect(0, 0, dims.canvasWidth, dims.canvasHeight);
				ctx.globalAlpha = current.current.opacity;
				ctx.drawImage(image, current.current.x, current.current.y, dims.drawWidth, dims.drawHeight);
			}

			rafId = requestAnimationFrame(animate);
		};

		rafId = requestAnimationFrame(animate);
		return () => cancelAnimationFrame(rafId);
	}, [image, offset, scale, isDragging, getDrawDimensions]);

	const nudge = useCallback((dx: number, dy: number) => {
		if (!image) return;
		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const {
			canvasWidth, canvasHeight, drawWidth, drawHeight,
		} = dims;
		const ranges = getMoveRanges(canvasWidth, canvasHeight, drawWidth, drawHeight);
		setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, ranges));
	}, [image, getDrawDimensions, scale]);

	const resetView = useCallback(() => {
		if (!image) return;
		setScale(1);
		const dims = getDrawDimensions(1);
		if (dims) {
			setOffset({
				x: (dims.canvasWidth - dims.drawWidth) / 2,
				y: (dims.canvasHeight - dims.drawHeight) / 2,
			});
		}
	}, [image, getDrawDimensions]);

	const handleMouseDown = (e: React.MouseEvent) => {
		if (!image) return;
		setIsDragging(true);
		dragStart.current = { x: e.clientX, y: e.clientY };
	};

	const handleMouseMove = (e: React.MouseEvent) => {
		if (!isDragging || !image || !canvasRef.current) return;

		const dims = getDrawDimensions(scale);
		if (!dims) return;
		const {
			drawWidth, drawHeight, canvasWidth, canvasHeight,
		} = dims;

		const dx = e.clientX - dragStart.current.x;
		const dy = e.clientY - dragStart.current.y;

		setOffset((prev) => {
			let newX = prev.x + dx;
			let newY = prev.y + dy;

			// Constraints: photo should always cover the entire canvas
			// newX + drawWidth >= canvasWidth  => newX >= canvasWidth - drawWidth
			// newX <= 0
			newX = Math.min(0, Math.max(canvasWidth - drawWidth, newX));
			newY = Math.min(0, Math.max(canvasHeight - drawHeight, newY));

			// Sync current values immediately for snappy drag
			current.current.x = newX;
			current.current.y = newY;

			return { x: newX, y: newY };
		});

		dragStart.current = { x: e.clientX, y: e.clientY };
	};

	const handleMouseUp = () => {
		setIsDragging(false);
	};

	const changeScale = useCallback((delta: number) => {
		if (!image) return;
		setScale((oldScale) => {
			const newScale = Math.max(1, oldScale + delta);
			if (newScale === oldScale) return oldScale;

			const dimsOld = getDrawDimensions(oldScale);
			const dimsNew = getDrawDimensions(newScale);

			if (dimsOld && dimsNew) {
				setOffset((prev) => {
					const ratio = newScale / oldScale;
					const centerX = dimsOld.canvasWidth / 2;
					const centerY = dimsOld.canvasHeight / 2;

					const nextX = centerX - (centerX - prev.x) * ratio;
					const nextY = centerY - (centerY - prev.y) * ratio;

					const ranges = getMoveRanges(
						dimsNew.canvasWidth,
						dimsNew.canvasHeight,
						dimsNew.drawWidth,
						dimsNew.drawHeight,
					);
					return clampOffset(nextX, nextY, ranges);
				});
			}
			return newScale;
		});
	}, [image, getDrawDimensions]);

	const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const { files } = e.target;
		if (!files) return;

		const processFile = (file: File) => {
			const reader = new FileReader();
			reader.onload = () => {
				const img = new Image();
				img.src = reader.result as string;
				img.onload = () => {
					isImporting.current = false;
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
	}, []);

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

						isImporting.current = true;
						setImage(img);
						setPhotoId(photo.id);
						setScale(importedScale);
						setOffset(importedOffset);

						current.current = {
							x: importedOffset.x,
							y: importedOffset.y,
							scale: importedScale,
							opacity: 0,
						};
					}
				};
			} catch (err) {
				// eslint-disable-next-line no-alert
				alert('Failed to import JSON: Invalid format');
				// eslint-disable-next-line no-console
				console.error(err);
			}
		};
		reader.readAsText(file);

		e.target.value = '';
	}, [getDrawDimensions]);

	const dims = getDrawDimensions(scale);
	const ranges = dims ? getMoveRanges(
		dims.canvasWidth,
		dims.canvasHeight,
		dims.drawWidth,
		dims.drawHeight,
	) : null;
	const possible = (ranges && image)
		? getMovePossibilities(offset, ranges)
		: {
			canLeft: false, canRight: false, canUp: false, canDown: false,
		};

	const isDefaultView = useMemo(() => {
		if (!image || scale !== 1) return false;
		const defaultDims = getDrawDimensions(1);
		if (!defaultDims) return true;
		const defaultX = (defaultDims.canvasWidth - defaultDims.drawWidth) / 2;
		const defaultY = (defaultDims.canvasHeight - defaultDims.drawHeight) / 2;
		return Math.abs(offset.x - defaultX) < 0.1 && Math.abs(offset.y - defaultY) < 0.1;
	}, [image, scale, offset, getDrawDimensions]);

	return (
		<div className="photo-editor">
			<div className="photo-editor__header">
				<h1 className="photo-editor__title">Photo Editor</h1>
				<div className="photo-editor__header-actions">
					<label htmlFor="jsonSelector" className="photo-editor__action-button">
						<IconUpload />
						Import JSON
						<input
							type="file"
							id="jsonSelector"
							className="photo-editor__upload-input"
							accept=".json"
							onChange={handleImport}
						/>
					</label>
					<label htmlFor="fileSelector" className="photo-editor__upload-label">
						<IconImport />
						Upload Image
						<input
							type="file"
							id="fileSelector"
							className="photo-editor__upload-input"
							accept="image/jpeg,image/png,image/gif"
							onChange={handlePhotoUpload}
						/>
					</label>
					<button
						type="button"
						className="photo-editor__action-button"
						onClick={handleExport}
						disabled={!image}
					>
						<IconExport />
						Export JSON
					</button>
				</div>
			</div>
			<div className="photo-editor__main">
				<div className="photo-editor__grid">
					<button
						type="button"
						className="photo-editor__button photo-editor__button--zoom-out"
						onClick={() => changeScale(-0.1)}
						disabled={scale <= 1}
						aria-label="Zoom out"
					>
						<IconZoomOut />
					</button>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--up"
						onClick={() => nudge(0, -NUDGE)}
						disabled={!possible.canUp}
						aria-label="Move up"
					>
						<IconArrowUp />
					</button>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--zoom-in"
						onClick={() => changeScale(0.1)}
						aria-label="Zoom in"
					>
						<IconZoomIn />
					</button>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--left"
						onClick={() => nudge(-NUDGE, 0)}
						disabled={!possible.canLeft}
						aria-label="Move left"
					>
						<IconArrowLeft />
					</button>
					<div className="photo-editor__canvas-container">
						<div className="photo-editor__canvas-badge">
							{CANVAS_WIDTH_INCHES}
							”x
							{CANVAS_HEIGHT_INCHES}
							”
						</div>
						<canvas
							ref={canvasRef}
							className="photo-editor__canvas"
							onMouseDown={handleMouseDown}
							onMouseMove={handleMouseMove}
							onMouseUp={handleMouseUp}
							onMouseLeave={handleMouseUp}
						/>
					</div>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--right"
						onClick={() => nudge(NUDGE, 0)}
						disabled={!possible.canRight}
						aria-label="Move right"
					>
						<IconArrowRight />
					</button>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--down"
						onClick={() => nudge(0, NUDGE)}
						disabled={!possible.canDown}
						aria-label="Move down"
					>
						<IconArrowDown />
					</button>
					<button
						type="button"
						className="photo-editor__button photo-editor__button--reset"
						onClick={resetView}
						disabled={!image || isDefaultView}
						aria-label="Restore default view"
					>
						<IconReset />
						Reset
					</button>
				</div>
			</div>
		</div>
	);
};
