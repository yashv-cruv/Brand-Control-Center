export const AllowedVideoFileFormats = [
	{ extension: '.mp4', mimeType: 'video/mp4' },
	{ extension: '.mov', mimeType: 'video/quicktime' },
	{ extension: '.avi', mimeType: 'video/avi' },
	{ extension: '.wmv', mimeType: 'video/x-ms-wmv' },
	{ extension: '.mkv', mimeType: 'video/x-matroska' },
	{ extension: '.webm', mimeType: 'video/webm' },
];

// Use for file selection from google drive for social-import > uploads
export const videoMimeTypes = [
	'video/mp4',
	'video/quicktime', // .mov
	'video/avi',
	'video/x-ms-wmv',
	'video/x-matroska', // .mkv
	'video/webm',
].join(',');
