import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { getMediaDurationFromMediaURL } from '@common/function/getMediaDuration';
import { AllowedVideoFileFormats } from '@lib/file-extensions';

export const loadDropboxApi = () => {
	const script = document.createElement('script');
	script.id = 'dropboxjs';
	script.type = 'text/javascript';
	script.src = EXTERNAL_LINKS.STORAGE.DROPBOX_SDK;
	script.setAttribute('data-app-key', process.env.NEXT_PUBLIC_DROPBOX_APP_KEY);
	document.body.appendChild(script);
};

export const openDropboxChooser = ({
	setVideoPreviewURL,
	uploadVideoAPI,
	currentTaskId,
	setCurrentTaskDetails,
	updateUploadedList,
}: any) => {
	// Define options for the Dropbox chooser
	const options = {
		success: async (selectedFiles: any) => {
			setVideoPreviewURL(selectedFiles[0]?.url ?? null);

			const filesPayload = await Promise.all(
				selectedFiles.map(async (item: any) => {
					let duration = 0;
					try {
						duration = await getMediaDurationFromMediaURL(item.link);
					} catch (error) {
						console.error('Error fetching media duration:', error);
					}
					return {
						id: item.id,
						name: item.name,
						url: item.link,
						duration: Math.round(duration),
						size: item.bytes,
						mimetype: 'video/mp4',
					};
				}),
			);

			try {
				const response = await uploadVideoAPI({
					files: filesPayload,
					source: 'dropbox',
					taskId: currentTaskId,
				});
				setCurrentTaskDetails(response.data.task_id, 'dropbox');
				updateUploadedList(); // Refresh the uploaded list after success
			} catch (error) {
				console.error('Error uploading video:', error); // Proper error handling
			}
		},
		cancel: () => {
			console.log('Dropbox Chooser was closed or canceled.');
		},
		linkType: 'direct', // "preview" or "direct"
		extensions: AllowedVideoFileFormats.map((item) => item.extension), // File types allowed
		sizeLimit: 2000000000, // 2 GB
	};

	// @ts-ignore
	if (window.Dropbox) {
		// @ts-ignore
		window.Dropbox.choose(options); // Open Dropbox Chooser in the same window
	} else {
		console.error('Dropbox script is not loaded');
	}
};
