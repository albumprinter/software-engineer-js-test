import { renderHook, act } from '@testing-library/react';
import { useResetView } from '../useResetView';

describe('useResetView', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const getDrawDimensions = (scale: number) => ({
		drawWidth: 1000 * scale,
		drawHeight: 1000 * scale,
		canvasWidth: 1000,
		canvasHeight: 1000,
	});
	const dispatch = jest.fn();
	const canvasRef = { current: { width: 1000, height: 1000 } };

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return resetView callback and isDefaultView status', () => {
		const { result } = renderHook(() => useResetView(
			mockImage,
			1,
			{ x: 0, y: 0 },
			getDrawDimensions,
			dispatch,
			canvasRef as any,
		));
		expect(typeof result.current.resetView).toBe('function');
		expect(result.current.isDefaultView).toBe(true);
	});

	it('should dispatch RESET_VIEW when resetView is called', () => {
		const { result } = renderHook(() => useResetView(
			mockImage,
			2,
			{ x: -100, y: -100 },
			getDrawDimensions,
			dispatch,
			canvasRef as any,
		));
		act(() => {
			result.current.resetView();
		});
		expect(dispatch).toHaveBeenCalledWith({ type: 'RESET_VIEW', canvasWidth: 1000, canvasHeight: 1000 });
	});

	it('should return false for isDefaultView if scale is not 1', () => {
		const { result } = renderHook(() => useResetView(
			mockImage,
			1.1,
			{ x: 0, y: 0 },
			getDrawDimensions,
			dispatch,
			canvasRef as any,
		));
		expect(result.current.isDefaultView).toBe(false);
	});

	it('should return false for isDefaultView if offset is not centered', () => {
		const { result } = renderHook(() => useResetView(
			mockImage,
			1,
			{ x: 10, y: 10 },
			getDrawDimensions,
			dispatch,
			canvasRef as any,
		));
		expect(result.current.isDefaultView).toBe(false);
	});

	it('resetView should do nothing if no image', () => {
		const { result } = renderHook(() => useResetView(
			undefined,
			1,
			{ x: 0, y: 0 },
			getDrawDimensions,
			dispatch,
			canvasRef as any,
		));
		act(() => {
			result.current.resetView();
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('resetView should do nothing if no canvasRef.current', () => {
		const emptyRef = { current: null } as any;
		const { result } = renderHook(() => useResetView(
			mockImage,
			1,
			{ x: 0, y: 0 },
			getDrawDimensions,
			dispatch,
			emptyRef,
		));
		act(() => {
			result.current.resetView();
		});
		expect(dispatch).not.toHaveBeenCalled();
	});

	it('isDefaultView should be true if getDrawDimensions returns null', () => {
		const nullDims = () => null as any;
		const { result } = renderHook(() => useResetView(
			mockImage,
			1,
			{ x: 0, y: 0 },
			nullDims,
			dispatch,
			canvasRef as any,
		));
		expect(result.current.isDefaultView).toBe(true);
	});
});
