import { renderHook } from '@testing-library/react';
import { useClampOnScale } from '../useClampOnScale';

describe('useClampOnScale', () => {
	const mockImage = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should dispatch CLAMP_OFFSET on scale change', () => {
		renderHook(({ scale }) => useClampOnScale(mockImage, scale, dispatch), {
			initialProps: { scale: 1 },
		});
		expect(dispatch).toHaveBeenCalledWith({ type: 'CLAMP_OFFSET' });
	});

	it('should do nothing when image is undefined', () => {
		renderHook(
			({ scale }) => useClampOnScale(undefined, scale, dispatch as any),
			{ initialProps: { scale: 1 } },
		);
		expect(dispatch).not.toHaveBeenCalled();
	});
});
