import React, {
	createContext, useContext, useReducer, useRef, useMemo,
} from 'react';
import { getMovePossibilities, getMoveRanges, clampOffset } from '../utils/movement';
import { getGeometry, getDefaultOffset, getClampedOffset } from '../utils/geometry';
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
import {
	DEFAULT_SCALE, DEFAULT_OFFSET, CANVAS_WIDTH_INCHES, CANVAS_HEIGHT_INCHES, PPI, MIN_SCALE,
} from '../constants';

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
	error: string | null;
}

interface PhotoEditorFullState extends PhotoEditorState {
	canvasRef: React.RefObject<HTMLCanvasElement>;
	isDragging: boolean;
	isDefaultView: boolean;
	possible: {
		canLeft: boolean;
		canRight: boolean;
		canUp: boolean;
		canDown: boolean;
	};
}

type PhotoEditorAction =
	| { type: 'SET_IMAGE'; payload: HTMLImageElement; photoId: string }
	| { type: 'SET_SCALE'; payload: number }
	| { type: 'SET_OFFSET'; payload: { x: number; y: number } }
	| { type: 'SET_VIEW'; payload: { scale: number; offset: { x: number; y: number }; photoId?: string } }
	| { type: 'SET_ERROR'; payload: string | null }
	| { type: 'RESET_VIEW'; canvasWidth: number; canvasHeight: number }
	| { type: 'MOVE'; payload: { dx: number; dy: number } }
	| { type: 'ZOOM'; payload: { delta: number } }
	| { type: 'CLAMP_OFFSET' };

const initialState: PhotoEditorState = {
	image: undefined,
	photoId: undefined,
	offset: DEFAULT_OFFSET,
	scale: DEFAULT_SCALE,
	error: null,
};

function photoEditorReducer(state: PhotoEditorState, action: PhotoEditorAction): PhotoEditorState {
	const canvasWidth = CANVAS_WIDTH_INCHES * PPI;
	const canvasHeight = CANVAS_HEIGHT_INCHES * PPI;

	switch (action.type) {
		case 'SET_IMAGE':
			return {
				...state,
				image: action.payload,
				photoId: action.photoId,
				error: null,
				scale: DEFAULT_SCALE,
				offset: getDefaultOffset(action.payload, canvasWidth, canvasHeight),
			};
		case 'SET_SCALE':
			return { ...state, scale: action.payload };
		case 'SET_OFFSET':
			return { ...state, offset: action.payload };
		case 'SET_VIEW':
			return {
				...state,
				scale: action.payload.scale,
				offset: action.payload.offset,
				photoId: action.payload.photoId || state.photoId,
			};
		case 'SET_ERROR':
			return { ...state, error: action.payload };
		case 'RESET_VIEW':
			if (!state.image) return state;
			return {
				...state,
				scale: DEFAULT_SCALE,
				offset: getDefaultOffset(state.image, action.canvasWidth, action.canvasHeight),
			};
		case 'MOVE': {
			if (!state.image) return state;
			const { dims } = getGeometry(state.image, canvasWidth, canvasHeight, state.scale);
			const ranges = getMoveRanges(canvasWidth, canvasHeight, dims.drawWidth, dims.drawHeight);
			return {
				...state,
				offset: clampOffset(
					state.offset.x + action.payload.dx,
					state.offset.y + action.payload.dy,
					ranges,
				),
			};
		}
		case 'ZOOM': {
			if (!state.image) return state;
			const { delta } = action.payload;
			const oldScale = state.scale;
			const newScale = Math.max(MIN_SCALE, oldScale + delta);
			if (newScale === oldScale) return state;

			const ratio = newScale / oldScale;
			const centerX = canvasWidth / 2;
			const centerY = canvasHeight / 2;

			const nextX = centerX - (centerX - state.offset.x) * ratio;
			const nextY = centerY - (centerY - state.offset.y) * ratio;

			const clamped = getClampedOffset(
				state.image,
				canvasWidth,
				canvasHeight,
				newScale,
				nextX,
				nextY,
			);

			return {
				...state,
				scale: newScale,
				offset: clamped,
			};
		}
		case 'CLAMP_OFFSET': {
			if (!state.image) return state;
			const { ranges } = getGeometry(state.image, canvasWidth, canvasHeight, state.scale);
			return {
				...state,
				offset: clampOffset(state.offset.x, state.offset.y, ranges),
			};
		}
		default:
			return state;
	}
}

const PhotoEditorStateContext = createContext<PhotoEditorFullState | null>(null);
const PhotoEditorActionsContext = createContext<PhotoEditorActions | null>(null);

export const PhotoEditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [state, dispatch] = useReducer(photoEditorReducer, initialState);
	const {
		image, photoId, offset, scale,
	} = state;

	const isImporting = useRef(false);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const current = useRef({
		x: 0, y: 0, scale: 1, opacity: 0,
	});

	const calcDrawDimensions = useDrawDimensions(image, canvasRef);

	useCanvasSetup(canvasRef);
	useImageInit(image, current, isImporting);
	useClampOnScale(image, scale, dispatch);

	const move = useMovement(image, dispatch);
	const { resetView, isDefaultView } = useResetView(
		image,
		scale,
		offset,
		calcDrawDimensions,
		dispatch,
		canvasRef,
	);

	const {
		isDragging, onMouseDown, onMouseMove, onMouseUp,
	} = useDrag(image, dispatch);

	useAnimation(image, offset, scale, isDragging, calcDrawDimensions, canvasRef, current);

	const changeScale = useZoom(image, dispatch);

	const { handlePhotoUpload, handleExport, handleImport } = useImportExport(
		image,
		scale,
		offset,
		calcDrawDimensions,
		dispatch,
		current,
		isImporting,
		photoId,
	);

	const possible = useMemo(() => {
		if (!image || !canvasRef.current) {
			return {
				canLeft: false, canRight: false, canUp: false, canDown: false,
			};
		}
		const { ranges } = getGeometry(image, canvasRef.current.width, canvasRef.current.height, scale);
		return getMovePossibilities(offset, ranges);
	}, [image, scale, offset]);

	const stateValue = useMemo(() => ({
		...state,
		canvasRef,
		isDragging,
		isDefaultView,
		possible,
	}), [state, isDragging, isDefaultView, possible]);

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
		dismissError: () => dispatch({ type: 'SET_ERROR', payload: null }),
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
