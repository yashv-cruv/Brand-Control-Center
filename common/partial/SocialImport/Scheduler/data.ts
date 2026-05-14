export const CARD_DATA = [
	{
		id: '695bb0e188fab8372485b580',
		brand_seq_id: 99,
		frequency: {
			type: 'daily',
			time_to_run: '09:00 AM',
			time_zone: 'GMT+5:30, Kolkata',
		},
		posting: {
			posting_type: 'auto_publish',
			frequency: {
				type: 'daily',
				time_to_run: '01:00 PM',
				time_zone: 'GMT+5:30, Kolkata',
			},
		},
		status: 'active',
		no_of_communities: 0,
		no_of_groups: 0,
	},
	// {
	// 		"id": "695bb16a88fab8372485b581",
	// 		"brand_seq_id": 99,
	// 		"community_group_mapping": [
	// 				{
	// 						"community_id": "42ea0388-979b-4496-8e18-18915d5ce67f",
	// 						"group_id": [
	// 								"d7a194a0-a933-4d87-8750-d7b96c528200"
	// 						]
	// 				}
	// 		],
	// 		"frequency": {
	// 				"type": "daily",
	// 				"time_to_run": "09:00 AM",
	// 				"time_zone": "GMT+5:30, Kolkata"
	// 		},
	// 		"posting": {
	// 				"posting_type": "auto_publish",
	// 				"frequency": {
	// 						"type": "daily",
	// 						"time_to_run": "01:00 PM",
	// 						"time_zone": "GMT+5:30, Kolkata"
	// 				}
	// 		},
	// 		"status": "active",
	// 		"no_of_communities": 1,
	// 		"no_of_groups": 1
	// },
	// {
	// 		"id": "695bb71ab657fcfdfbd7e7e2",
	// 		"brand_seq_id": 99,
	// 		"community_group_mapping": [
	// 				{
	// 						"community_id": "42ea0388-979b-4496-8e18-18915d5ce67f",
	// 						"group_id": [
	// 								"d7a194a0-a933-4d87-8750-d7b96c528200"
	// 						]
	// 				}
	// 		],
	// 		"frequency": {
	// 				"type": "daily",
	// 				"time_to_run": "09:00 AM",
	// 				"time_zone": "GMT+9:00, Tokyo, Osaka"
	// 		},
	// 		"posting": {
	// 				"posting_type": "auto_publish",
	// 				"frequency": {
	// 						"type": "daily",
	// 						"time_to_run": "01:00 PM",
	// 						"time_zone": "GMT+9:00, Tokyo, Osaka"
	// 				}
	// 		},
	// 		"status": "active",
	// 		"no_of_communities": 1,
	// 		"no_of_groups": 1
	// }
];

export const EIDT_DATA = {
	name: 'Scheduler 1',
	status: 'active',
	id: '695bb0e188fab8372485b580',
	frequency: {
		type: 'weekly',
		time_to_run: '09:00 AM',
		time_zone: 'GMT+5:30, Kolkata',
		interval_hours: null,
		day_of_week: 0,
		day_of_month: 30,
	},
	posting: {
		posting_type: 'scheduled',
		frequency: {
			type: 'weekly',
			time_to_run: '01:00 PM',
			time_zone: 'GMT+5:30, Kolkata',
			interval_hours: null,
			day_of_week: 1,
			day_of_month: 22,
		},
	},
	socials: [
		{
			brand: {
				brand_id: 3140,
				name: 'Cordelia',
				handle: 'cordeliacruises',
				logo: 'https://media.qa.begenuin.com/uploads/profile_images/brandProfileLogo_1755752476954.png',
			},
			social_data: [
				{
					social_id: '68a6a271a5463a1c4feeb9cc',
					handle: 'cordeliacruises',
					platform: 'youtube',
				},
				{
					social_id: '68a7fd7c1eacde7cc602bb9b',
					handle: 'cordeliacruises',
					platform: 'instagram',
				},
			],
		},
	],
	community_group_mapping: [
		{
			id: 'eeab5870-f462-4032-b312-3fb0b233aacc',
			name: 'buxomcosmetics',
			handle: 'buxomcosmetics',
			dp_s: null,
			dp_m: null,
			dp_l: null,
			groups: [
				{
					id: '51265885-495a-452c-a4dc-a0f7ef73fa31',
					name: 'About me',
					handle: 'buxomcosmetics',
					dp_s: null,
					dp_m: null,
					dp_l: null,
				},
			],
		},
	],
};
