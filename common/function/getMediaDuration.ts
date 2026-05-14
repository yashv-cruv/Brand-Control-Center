export const getMediaDurationFromFile = (file: any) => {
	return new Promise((resolve) => {
		if (!file) {
			// reject('No file provided');
			return;
		}

		const fileURL = URL.createObjectURL(file);
		const media = document.createElement(file.type.startsWith('audio') ? 'audio' : 'video');

		media.src = fileURL;
		media.preload = 'metadata'; // Load metadata to get duration

		media.onloadedmetadata = function () {
			URL.revokeObjectURL(media.src); // Free memory
			resolve(media.duration); // Return duration in seconds
		};

		media.onerror = function () {
			// reject('Error loading media');
		};
	});
};

export const getMediaDurationFromMediaURL = (url: string): Promise<number> => {
	return new Promise((resolve) => {
		if (!url) {
			// reject('No URL provided');
			return;
		}

		const media = document.createElement('video'); // Assuming it's a video URL; you can extend this to handle audio as well

		media.src = url;
		media.preload = 'metadata'; // Only load metadata to get duration

		media.onloadedmetadata = function () {
			resolve(media.duration); // Return duration in seconds
		};

		media.onerror = function () {
			// reject('Error loading media from URL');
		};
	});
};
