export const createFileFromCanvas = async (
	canvas: HTMLCanvasElement,
	fileName: string = 'croppedImage',
	quality: number = 0.7,
	callback?: (file: File) => void,
): Promise<File | null> => {
	return new Promise<File | null>((resolve) => {
		canvas.toBlob(
			(blob: Blob | null) => {
				if (blob) {
					const timestamp = Date.now();
					const name = `${fileName}_${timestamp}.png`;
					const file = new File([blob], name, { type: 'image/png' });

					// If callback is provided, call it (callback-based usage)
					if (callback) {
						callback(file);
					}

					// Resolve the promise with the file
					resolve(file);
				} else {
					resolve(null); // Return null if Blob creation fails
				}
			},
			'image/png',
			quality,
		);
	});
};
