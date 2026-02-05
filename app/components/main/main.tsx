import React, { useCallback, useMemo } from 'react';
import './main.scss';
import {
	CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, MOVE, ZOOM_STEP,
} from '../../constants';
import {
	IconZoomIn, IconZoomOut,
	IconArrowUp, IconArrowDown, IconArrowLeft, IconArrowRight, IconReset,
} from '../icons';
import { usePhotoEditorState, usePhotoEditorActions } from '../../context/context';
import { Button } from '../button/button';
import { useLongPress } from '../../hooks/useLongPress';

export const PhotoEditorMain: React.FC = () => {
	const {
		image, scale, canvasRef, isDefaultView, possible,
	} = usePhotoEditorState();
	const {
		onMouseDown, onMouseMove, onMouseUp, move, changeScale, resetView,
	} = usePhotoEditorActions();

	const moveUpCallback = useCallback(() => move(0, -MOVE), [move]);
	const moveDownCallback = useCallback(() => move(0, MOVE), [move]);
	const moveLeftCallback = useCallback(() => move(-MOVE, 0), [move]);
	const moveRightCallback = useCallback(() => move(MOVE, 0), [move]);

	const moveUp = useLongPress(moveUpCallback);
	const moveDown = useLongPress(moveDownCallback);
	const moveLeft = useLongPress(moveLeftCallback);
	const moveRight = useLongPress(moveRightCallback);

	const zoomIn = useCallback(() => changeScale(ZOOM_STEP), [changeScale]);
	const zoomOut = useCallback(() => changeScale(-ZOOM_STEP), [changeScale]);

	const zoomInIcon = useMemo(() => <IconZoomIn />, []);
	const zoomOutIcon = useMemo(() => <IconZoomOut />, []);
	const upIcon = useMemo(() => <IconArrowUp />, []);
	const downIcon = useMemo(() => <IconArrowDown />, []);
	const leftIcon = useMemo(() => <IconArrowLeft />, []);
	const rightIcon = useMemo(() => <IconArrowRight />, []);
	const resetIcon = useMemo(() => <IconReset />, []);

	return (
		<div className="photo-editor__main" data-testid="photo-editor-main">
			<div className="photo-editor__grid">
				<Button
					className="photo-editor__button photo-editor__button--zoom-out"
					onClick={zoomOut}
					disabled={!image || scale <= 1}
					ariaLabel="Zoom out"
					icon={zoomOutIcon}
					testId="zoom-out-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--up"
					{...moveUp}
					disabled={!possible.canUp}
					ariaLabel="Move up"
					icon={upIcon}
					testId="move-up-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--zoom-in"
					onClick={zoomIn}
					disabled={!image}
					ariaLabel="Zoom in"
					icon={zoomInIcon}
					testId="zoom-in-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--left"
					{...moveLeft}
					disabled={!possible.canLeft}
					ariaLabel="Move left"
					icon={leftIcon}
					testId="move-left-button"
				/>
				<div className="photo-editor__canvas-container" data-testid="canvas-container">
					<div className="photo-editor__canvas-badge" data-testid="canvas-badge">
						{CANVAS_WIDTH_INCHES}
						”x
						{CANVAS_HEIGHT_INCHES}
						”
					</div>
					<canvas
						ref={canvasRef}
						className="photo-editor__canvas"
						onMouseDown={onMouseDown}
						onMouseMove={onMouseMove}
						onMouseUp={onMouseUp}
						onMouseLeave={onMouseUp}
						aria-label="Photo editor canvas"
						data-testid="photo-editor-canvas"
					/>
				</div>
				<Button
					className="photo-editor__button photo-editor__button--right"
					{...moveRight}
					disabled={!possible.canRight}
					ariaLabel="Move right"
					icon={rightIcon}
					testId="move-right-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--down"
					{...moveDown}
					disabled={!possible.canDown}
					ariaLabel="Move down"
					icon={downIcon}
					testId="move-down-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--reset"
					onClick={resetView}
					disabled={!image || isDefaultView}
					ariaLabel="Restore default view"
					icon={resetIcon}
					testId="reset-view-button"
				>
					Reset
				</Button>
			</div>
		</div>
	);
};
