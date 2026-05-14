const fieldsConfig = [
	{
		key: 'section_details',
		section: 'Section Details',
		type: 'checkbox-group',
		hasParent: true,
		disabled: false,
		fields: [
			{ name: 'title', label: 'Title', checked: false },
			{ name: 'sub_title', label: 'Subtitle', checked: false },
			{ name: 'cover', label: 'Cover', checked: false },
			{ name: 'thumbnail', label: 'Thumbnail', checked: false },
			{ name: 'no_of_clips', label: 'Number of clips', checked: false },
		],
	},
	{
		key: 'video_details',
		section: 'Video Details',
		type: 'checkbox-group',
		hasParent: true,
		fields: [
			{ name: 'post_date', label: 'Post Date', checked: false },
			{ name: 'video_duration', label: 'Video Duration', checked: false },
			{ name: 'post_description', label: 'Post Description', checked: false },
			{ name: 'show_linkouts', label: 'Linkouts', checked: false },
		],
	},
	// {
	// 	key: 'no_of_clips',
	// 	section: 'Number of Clips',
	// 	type: 'checkbox-group',
	// 	hasParent: true,
	// 	checked: false,
	// 	fields: [],
	// },
	{
		key: 'social_interaction_counts',
		section: 'Social Interaction Counts',
		type: 'checkbox-group',
		hasParent: true,
		fields: [
			{ name: 'views', label: 'Views', checked: false },
			{ name: 'reactions', label: 'Reactions', checked: false },
			{ name: 'comments', label: 'Comments', checked: false },
		],
	},
	// {
	// 	key: 'linkouts',
	// 	section: 'Linkouts',
	// 	type: 'radio-group',
	// 	hasParent: true,
	// 	fields: [
	// 		{ name: 'landscape', label: 'Landscape', checked: false },
	// 		{ name: 'portrait', label: 'Portrait', checked: false },
	// 	],
	// },
	{
		key: 'none',
		section: 'None',
		type: 'checkbox-group',
		hasParent: true,
		checked: false,
		fields: [],
	},
];

export default fieldsConfig;
