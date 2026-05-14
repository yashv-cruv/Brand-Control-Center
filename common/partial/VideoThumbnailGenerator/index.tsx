import { useCallback, useEffect, useRef } from 'react';

type GenerateThumbnailProps = {
	video: HTMLVideoElement | null; // Define the type for video
	startGenerate: boolean;
};

// Helper function to convert dataURL to Blob with error handling
const dataURLToBlob = (dataURL: string): Blob | null => {
	try {
		const byteString = atob(dataURL.split(',')[1]);
		const mimeString = dataURL.split(',')[0].split(':')[1].split(';')[0];

		const arrayBuffer = new ArrayBuffer(byteString.length);
		const intArray = new Uint8Array(arrayBuffer);

		// Fill the arrayBuffer with byte values from the dataURL
		// eslint-disable-next-line no-plusplus
		for (let i = 0; i < byteString.length; i++) {
			intArray[i] = byteString.charCodeAt(i);
		}

		return new Blob([intArray], { type: mimeString });
	} catch (error) {
		console.error('Error converting dataURL to Blob:', error);
		return null;
	}
};

export const newGenerateThumbnail = ({
	video,
	startGenerate,
}: GenerateThumbnailProps): Promise<string | File> => {
	return new Promise((resolve) => {
		// Check if the video element is a valid HTMLVideoElement
		if (!(video instanceof HTMLVideoElement)) {
			console.error('Provided video is not a valid HTMLVideoElement');
			resolve('');
			return;
		}

		// Create canvas element programmatically
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('2d');

		// Check if canvas and context are available
		if (!canvas || !context) {
			console.error('Failed to create canvas or context');
			resolve(''); // Return an empty string if canvas or context is not available
			return;
		}

		canvas.width = video.videoWidth;
		canvas.height = video.videoHeight;

		// Event listener for when the video is ready to play
		const handleLoadedData = () => {
			if (startGenerate) {
				// Draw the video frame onto the canvas
				context.drawImage(video, 0, 0, canvas.width, canvas.height);
				const dataURL = canvas.toDataURL('image/png');

				// Convert dataURL to Blob
				const blob = dataURLToBlob(dataURL);

				// Check if Blob conversion was successful
				if (blob) {
					const timestamp = Date.now();

					// Convert Blob to File
					const file = new File([blob], `thumbnail_${timestamp}.png`, {
						type: 'image/png',
					});

					resolve(file); // Return the generated File object
				} else {
					resolve(''); // In case of Blob conversion failure
				}
			} else {
				context.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas if not generating
				resolve(''); // Return an empty string if not generating
			}

			// Clean up event listener after capturing
			video.removeEventListener('loadeddata', handleLoadedData);
		};

		// Add event listener for loaded data
		video.addEventListener('loadeddata', handleLoadedData);

		// If the video is already loaded, call the handler immediately
		if (video.readyState >= 2) {
			handleLoadedData();
		}
	});
};

type VideoThumbnailGeneratorProps = {
	videoURL: string;
	numThumbnails: number;
};

export const videoThumbnailGenerator = ({
	videoURL,
	numThumbnails,
}: VideoThumbnailGeneratorProps): Promise<string[]> => {
	return new Promise((resolve, reject) => {
		// Create video element programmatically
		const video = document.createElement('video');
		video.crossOrigin = 'anonymous'; // To handle cross-origin issues if any
		video.src = videoURL;

		// Create canvas element programmatically
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('2d');

		// Handle video metadata loaded
		video.onloadedmetadata = () => {
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;

			const { duration } = video;
			const interval = duration / (numThumbnails + 1); // Time interval between thumbnails
			const generatedThumbnails: string[] = [];

			// Generate the thumbnails based on the intervals
			const generateAllThumbnails = async () => {
				// eslint-disable-next-line no-plusplus
				for (let i = 1; i <= numThumbnails; i++) {
					const seekTime = interval * i;

					// eslint-disable-next-line no-await-in-loop
					await new Promise<void>((resolveSeek) => {
						video.currentTime = seekTime;

						video.onseeked = () => {
							context?.drawImage(video, 0, 0, canvas.width, canvas.height);
							const thumbnail = canvas.toDataURL('image/png');
							generatedThumbnails.push(thumbnail);
							resolveSeek();
						};
					});
				}
				resolve(generatedThumbnails); // Resolve the promise with the generated thumbnails
			};

			generateAllThumbnails();
		};

		// Handle video loading error
		video.onerror = () => {
			// eslint-disable-next-line prefer-promise-reject-errors
			reject('Failed to load video. Please check the video URL.');
		};
	});
};

export const VideoThumbnailGenerator = ({ videoURL }: { videoURL: string }) => {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const thumbnailsRef = useRef<HTMLDivElement | null>(null);

	const generateThumbnails = useCallback(async (numThumbnails = 7) => {
		const video = videoRef.current;
		const canvas = canvasRef.current;
		const context = canvas?.getContext('2d');
		const thumbnails = thumbnailsRef.current;

		if (video && canvas && context && thumbnails) {
			const { duration } = video;

			// Validate duration
			// eslint-disable-next-line no-restricted-globals
			if (isNaN(duration) || duration === 0) {
				console.error('Invalid video duration.');
				return;
			}

			const totalThumbnails = numThumbnails;
			const interval = duration / (totalThumbnails + 1);

			thumbnails.innerHTML = ''; // Clear previous thumbnails

			// eslint-disable-next-line no-plusplus
			for (let i = 1; i <= totalThumbnails; i++) {
				const seekTime = interval * i;

				// eslint-disable-next-line no-await-in-loop
				await new Promise<void>((resolve) => {
					video.currentTime = seekTime;

					const handleSeek = () => {
						context.drawImage(video, 0, 0, canvas.width, canvas.height);
						const dataURL = canvas.toDataURL('image/png');
						const img = document.createElement('img');
						img.src = dataURL;
						img.style.height = '100px'; // Maintain original aspect ratio
						thumbnails.appendChild(img);
						video.removeEventListener('seeked', handleSeek);
						resolve(); // Proceed to the next thumbnail
					};

					video.addEventListener('seeked', handleSeek);
				});
			}
		}
	}, []);

	useEffect(() => {
		const video = videoRef.current;

		if (video) {
			video.onloadedmetadata = () => {
				const canvas = canvasRef.current;
				if (canvas) {
					canvas.width = video.videoWidth;
					canvas.height = video.videoHeight;
				}
				// Generate thumbnails once metadata is loaded
				generateThumbnails(7);
			};
		}
	}, [videoURL, generateThumbnails]);

	return (
		<>
			{/* Hidden video and canvas for thumbnail generation */}
			{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
			<video ref={videoRef} crossOrigin='anonymous' className='d-none'>
				<source src={videoURL} />
			</video>
			<canvas ref={canvasRef} className='d-none' />
			{/* Thumbnails preview */}
			<div className='thumbnail-list bg-gray-200' ref={thumbnailsRef} />
		</>
	);
};
