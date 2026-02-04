export const getDrawDimensions = (
	image: HTMLImageElement,
	canvasWidth: number,
	canvasHeight: number,
	scale: number,
) => {
	const imgWidth = image.naturalWidth;
	const imgHeight = image.naturalHeight;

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
		drawWidth: baseWidth * scale,
		drawHeight: baseHeight * scale,
		canvasWidth,
		canvasHeight,
	};
};
