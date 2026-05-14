export const videoFields = [
	{
		field: 'id',
		required: true,
		type: 'String',
		description: 'Unique identifier for the video. Used for deduplication.',
	},
	{
		field: 'title',
		required: false,
		type: 'String',
		description: 'Title of the video displayed in the platform.',
	},
	{
		field: 'video_url',
		required: true,
		type: 'String',
		description: 'Direct URL to the video file (mp4, mov, etc.). Also used for deduplication.',
	},
	{
		field: 'duration',
		required: true,
		type: 'Number',
		description: 'Video length in seconds. Videos over 300s will be skipped.',
	},
	{
		field: 'description',
		required: false,
		type: 'String',
		description: 'Short description or caption for the video.',
	},
	{
		field: 'thumbnail',
		required: false,
		type: 'String',
		description: 'URL to the thumbnail image shown in the feed.',
	},
	{
		field: 'published_at',
		required: false,
		type: 'String',
		description: 'Publication date (e.g., 2026-03-01T09:00:00Z).',
	},
];
