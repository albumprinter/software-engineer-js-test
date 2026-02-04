import React, {
	createContext, useContext, useState, useRef, useMemo,
} from 'react';
import { getMovePossibilities, getMoveRanges } from '../utils/movement';
import { useCanvasSetup } from '../hooks/useCanvasSetup';
import { useDrawDimensions } from '../hooks/useDrawDimensions';
import { useImageInit } from '../hooks/useImageInit';
import { useClampOnScale } from '../hooks/useClampOnScale';
import { useAnimation } from '../hooks/useAnimation';
import { useMovement } from '../hooks/useMovement';
import { useDrag } from '../hooks/useDrag';
import { useZoom } from '../hooks/useZoom';
import { useResetView } from '../hooks/useResetView';
import { useImportExport } from '../hooks/useImportExport';

interface PhotoEditorActions {
	onMouseDown: (e: React.MouseEvent) => void;
	onMouseMove: (e: React.MouseEvent) => void;
	onMouseUp: () => void;
	move: (dx: number, dy: number) => void;
	changeScale: (delta: number) => void;
	resetView: () => void;
	handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
	handleExport: () => void;
	handleImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
	dismissError: () => void;
}

interface PhotoEditorState {
	image: HTMLImageElement | undefined;
	photoId: string | undefined;
	offset: { x: number; y: number };
	scale: number;
	canvasRef: React.RefObject<HTMLCanvasElement>;
	isDragging: boolean;
	isDefaultView: boolean;
	error: string | null;
	possible: {
		canLeft: boolean;
		canRight: boolean;
		canUp: boolean;
		canDown: boolean;
	};
}

const PhotoEditorStateContext = createContext<PhotoEditorState | null>(null);
const PhotoEditorActionsContext = createContext<PhotoEditorActions | null>(null);

export const PhotoEditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [image, setImage] = useState<HTMLImageElement>();
	const [photoId, setPhotoId] = useState<string>();
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	const [scale, setScale] = useState(1);
	const [error, setError] = useState<string | null>(null);
	const isImporting = useRef(false);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const current = useRef({
		x: 0, y: 0, scale: 1, opacity: 0,
	});

	const getDrawDimensions = useDrawDimensions(image, canvasRef);

	useCanvasSetup(canvasRef);
	useImageInit(image, getDrawDimensions, setScale, setOffset, current, isImporting);
	useClampOnScale(image, scale, getDrawDimensions, setOffset);

	const move = useMovement(image, scale, getDrawDimensions, setOffset);
	const { resetView, isDefaultView } = useResetView(
		image,
		scale,
		offset,
		getDrawDimensions,
		setScale,
		setOffset,
	);

	const {
		isDragging, onMouseDown, onMouseMove, onMouseUp,
	} = useDrag(image, scale, getDrawDimensions, setOffset, current);

	useAnimation(image, offset, scale, isDragging, getDrawDimensions, canvasRef, current);

	const changeScale = useZoom(image, getDrawDimensions, setScale, setOffset);

	const { handlePhotoUpload, handleExport, handleImport } = useImportExport(
		image,
		scale,
		offset,
		getDrawDimensions,
		setImage,
		setPhotoId,
		setScale,
		setOffset,
		current,
		isImporting,
		photoId,
		setError,
	);

	const possible = useMemo(() => {
		const dims = getDrawDimensions(scale);
		const ranges = dims ? getMoveRanges(
			dims.canvasWidth,
			dims.canvasHeight,
			dims.drawWidth,
			dims.drawHeight,
		) : null;
		return (ranges && image)
			? getMovePossibilities(offset, ranges)
			: {
				canLeft: false, canRight: false, canUp: false, canDown: false,
			};
	}, [getDrawDimensions, scale, image, offset]);

	const stateValue = useMemo(() => ({
		image,
		photoId,
		offset,
		scale,
		canvasRef,
		isDragging,
		isDefaultView,
		error,
		possible,
	}), [
		image,
		photoId,
		offset,
		scale,
		isDragging,
		isDefaultView,
		error,
		possible,
	]);

	const actionsValue = useMemo(() => ({
		onMouseDown,
		onMouseMove,
		onMouseUp,
		move,
		changeScale,
		resetView,
		handlePhotoUpload,
		handleExport,
		handleImport,
		dismissError: () => setError(null),
	}), [
		onMouseDown,
		onMouseMove,
		onMouseUp,
		move,
		changeScale,
		resetView,
		handlePhotoUpload,
		handleExport,
		handleImport,
	]);

	return (
		<PhotoEditorStateContext.Provider value={stateValue}>
			<PhotoEditorActionsContext.Provider value={actionsValue}>
				{children}
			</PhotoEditorActionsContext.Provider>
		</PhotoEditorStateContext.Provider>
	);
};

export const usePhotoEditorState = () => {
	const context = useContext(PhotoEditorStateContext);
	if (!context) {
		throw new Error('usePhotoEditorState must be used within a PhotoEditorProvider');
	}
	return context;
};

export const usePhotoEditorActions = () => {
	const context = useContext(PhotoEditorActionsContext);
	if (!context) {
		throw new Error('usePhotoEditorActions must be used within a PhotoEditorProvider');
	}
	return context;
};
