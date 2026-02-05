import React from 'react';
import './main.scss';
import {
	CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, MOVE,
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

	const moveUp = useLongPress(() => move(0, -MOVE));
	const moveDown = useLongPress(() => move(0, MOVE));
	const moveLeft = useLongPress(() => move(-MOVE, 0));
	const moveRight = useLongPress(() => move(MOVE, 0));

	return (
		<div className="photo-editor__main" data-testid="photo-editor-main">
			<div className="photo-editor__grid">
				<Button
					className="photo-editor__button photo-editor__button--zoom-out"
					onClick={() => changeScale(-0.1)}
					disabled={!image || scale <= 1}
					ariaLabel="Zoom out"
					icon={<IconZoomOut />}
					testId="zoom-out-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--up"
					{...moveUp}
					disabled={!possible.canUp}
					ariaLabel="Move up"
					icon={<IconArrowUp />}
					testId="move-up-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--zoom-in"
					onClick={() => changeScale(0.1)}
					disabled={!image}
					ariaLabel="Zoom in"
					icon={<IconZoomIn />}
					testId="zoom-in-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--left"
					{...moveLeft}
					disabled={!possible.canLeft}
					ariaLabel="Move left"
					icon={<IconArrowLeft />}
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
					icon={<IconArrowRight />}
					testId="move-right-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--down"
					{...moveDown}
					disabled={!possible.canDown}
					ariaLabel="Move down"
					icon={<IconArrowDown />}
					testId="move-down-button"
				/>
				<Button
					className="photo-editor__button photo-editor__button--reset"
					onClick={resetView}
					disabled={!image || isDefaultView}
					ariaLabel="Restore default view"
					icon={<IconReset />}
					testId="reset-view-button"
				>
					Reset
				</Button>
			</div>
		</div>
	);
};
