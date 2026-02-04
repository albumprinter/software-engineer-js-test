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
		<div className="photo-editor__main">
			<div className="photo-editor__grid">
				<Button
					className="photo-editor__button photo-editor__button--zoom-out"
					onClick={() => changeScale(-0.1)}
					disabled={scale <= 1}
					ariaLabel="Zoom out"
					icon={<IconZoomOut />}
				/>
				<Button
					className="photo-editor__button photo-editor__button--up"
					{...moveUp}
					disabled={!possible.canUp}
					ariaLabel="Move up"
					icon={<IconArrowUp />}
				/>
				<Button
					className="photo-editor__button photo-editor__button--zoom-in"
					onClick={() => changeScale(0.1)}
					ariaLabel="Zoom in"
					icon={<IconZoomIn />}
				/>
				<Button
					className="photo-editor__button photo-editor__button--left"
					{...moveLeft}
					disabled={!possible.canLeft}
					ariaLabel="Move left"
					icon={<IconArrowLeft />}
				/>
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
						onMouseDown={onMouseDown}
						onMouseMove={onMouseMove}
						onMouseUp={onMouseUp}
						onMouseLeave={onMouseUp}
					/>
				</div>
				<Button
					className="photo-editor__button photo-editor__button--right"
					{...moveRight}
					disabled={!possible.canRight}
					ariaLabel="Move right"
					icon={<IconArrowRight />}
				/>
				<Button
					className="photo-editor__button photo-editor__button--down"
					{...moveDown}
					disabled={!possible.canDown}
					ariaLabel="Move down"
					icon={<IconArrowDown />}
				/>
				<Button
					className="photo-editor__button photo-editor__button--reset"
					onClick={resetView}
					disabled={!image || isDefaultView}
					ariaLabel="Restore default view"
					icon={<IconReset />}
				>
					Reset
				</Button>
			</div>
		</div>
	);
};
