import { useOptionsStore } from '@providers/store';

const brandName = useOptionsStore?.getState()?.brand?.name;

// Community Type 1: Public Community
export const publicCommunityLoopconfig = [
	{
		id: 3,
		title: 'Who can see this Group',
		access_types: [
			{
				id: 5,
				icon: 'Earth',
				title: 'Everyone',
				description: `Your Group can be seen by everyone, including people who don't have an account on ${brandName}.`,
				is_default: true,
			},
			{
				id: 6,
				icon: 'Moderators',
				title: 'Group Members only',
				description: 'Only Group Members and Community Admins can see this Group.',
				is_default: false,
				disabled_access_types: [9],
			},
		],
	},
	{
		id: 5,
		title: 'Who can post in this Group',
		access_types: [
			{
				id: 9,
				icon: 'GroupsOutline',
				title: 'All community members',
				description: 'All members can collaborate and post in this Group.',
				is_default: true,
			},
			{
				id: 10,
				icon: 'Moderators',
				title: 'Group Members only',
				description: 'Only Group Members and Community Admins can post in this Group',
				is_default: false,
			},
		],
	},
];

// Community Type 2: Private Community
export const privateCommunityLoopConfig = [
	{
		id: 4,
		title: 'Who can see this Group',
		access_types: [
			{
				id: 7,
				icon: 'GroupsOutline',
				title: 'All community members',
				description: 'Only community members can see this Group',
				is_default: true,
			},
			{
				id: 8,
				icon: 'Moderators',
				title: 'Group Members only',
				description: 'Only Group Members and Community Mods can see this Group.',
				is_default: false,
				disabled_access_types: [11],
			},
		],
	},
	{
		id: 6,
		title: 'Who can post in this Group',
		access_types: [
			{
				id: 11,
				icon: 'GroupsOutline',
				title: 'All community members',
				description: 'All members can collaborate and post in this Group',
				is_default: true,
			},
			{
				id: 12,
				icon: 'CheckCircleOutline',
				title: 'Invite-only',
				description:
					'Only the community members invited or approved by you can post in this Group',
				is_default: false,
			},
		],
	},
];
