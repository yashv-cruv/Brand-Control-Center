import { useOptionsStore } from '@providers/store';
import { TTab } from './types';

export const DESKTOP_TABS: TTab[] = [
	{
		title: 'Add Brand Elements',
		id: 'BRAND_ELEMENTS',
		tabs: [
			{
				title: 'Brand Assets',
				id: 'brand_elements',
				groupID: 'BRAND_ELEMENTS',
				tabID: 'TAB_ASSETS',
				permissionId: 'brand_assets',
			},
			{
				title: 'Brand Categories',
				id: 'category_selection',
				groupID: 'BRAND_ELEMENTS',
				tabID: 'TAB_CATEGORIES',
				permissionId: 'brand_categories',
			},
			{
				title: 'Brand Guidelines',
				id: 'guidelines_selection',
				groupID: 'BRAND_ELEMENTS',
				tabID: 'TAB_GUIDELINES',
				permissionId: 'brand_guidelines',
			},
			{
				title: 'Brand Persona',
				id: 'brand_persona',
				groupID: 'BRAND_ELEMENTS',
				tabID: 'TAB_PERSONA',
				permissionId: 'brand_persona',
			},
		],
	},
	{
		title: 'Launch Community Media Network',
		id: 'COMMUNITY_MEDIA',
		tabs: [
			{
				title: 'Brand type',
				id: 'brand_type',
				groupID: 'COMMUNITY_MEDIA',
				tabID: 'TAB_BRAND_TYPE',
				permissionId: 'brand_type',
			},
			{
				title: 'Consumer Brands',
				id: 'consumer_brands',
				groupID: 'COMMUNITY_MEDIA',
				tabID: 'TAB_CONSUMER_BRANDS',
				permissionId: 'brand_partners',
			},
		],
	},
	{
		title: 'Publish Brand Community',
		id: 'BRAND_COMMUNITY',
		tabs: [
			{
				title: 'Brand Community',
				id: 'brand_community',
				groupID: 'BRAND_COMMUNITY',
				tabID: 'TAB_BUILD_COMMUNITIES',
				permissionId: ['activity', 'import'],
			},
			{
				title: 'White label Settings',
				id: 'white_label',
				groupID: 'BRAND_COMMUNITY',
				tabID: 'TAB_WHITE_LABEL_SETTINGS',
				permissionId: 'white_label_settings',
			},
			{
				title: 'Outbound Communications',
				id: 'white_label_email_sender',
				groupID: 'BRAND_COMMUNITY',
				tabID: 'TAB_WHITE_LABEL_EMAIL_SENDER',
				permissionId: 'outbound_communications',
			},
			{
				title: 'SDK Integration',
				id: 'sdk_integration',
				groupID: 'BRAND_COMMUNITY',
				tabID: 'TAB_SDK_INTEGRATION',
				permissionId: 'sdk_integration',
			},
		],
	},
	{
		title: 'Add Users',
		id: 'ADD_USERS',
		tabs: [
			{
				title: 'Creators',
				id: 'add_community_builders',
				groupID: 'ADD_USERS',
				tabID: 'TAB_ADD_COMMUNITY_BUILDERS',
				permissionId: 'creators',
			},
			{
				title: 'Community Members',
				id: 'add_community_members',
				groupID: 'ADD_USERS',
				tabID: 'TAB_ADD_COMMUNITY_MEMBERS',
				permissionId: 'community_members',
			},
			{
				title: 'Group Members',
				id: 'add_loop_collaborators',
				groupID: 'ADD_USERS',
				tabID: 'TAB_ADD_LOOP_COLLABORATORS',
				permissionId: 'group_members',
			},
		],
	},
	{
		title: 'Sign Contract',
		id: 'SUBSCRIPTION',
		tabs: [
			{
				title: 'Contract',
				id: 'saas_agreement',
				groupID: 'SUBSCRIPTION',
				tabID: 'TAB_SIGN_CONTRACT',
				permissionId: 'contract',
			},
		],
	},
];

/* ====================== Next Accessible Tab Based on Permissions START ====================== */
const { permissions } = useOptionsStore.getState();

const flattenTabs = (tabsConfig: TTab[]) => {
	return tabsConfig.flatMap((group) =>
		group.tabs.map((tab) => ({
			...tab,
			groupTitle: group.title,
			groupId: group.id,
		})),
	);
};

const hasViewPermission = (permissionId: string | string[]) =>
	Array.isArray(permissionId)
		? permissionId.every((id) => permissions[id]?.view)
		: permissions[permissionId]?.view;

const SKIPPED_TABS_FOR_NOT_RMN = ['TAB_CONSUMER_BRANDS', 'TAB_SIGN_TERM_SHEET'];

export function getNextAccessibleStep(
	currentTabId: string,
	tabs: any[] = [],
	isMobile = false,
	isRmnBrand = false,
) {
	const allTabs = isMobile ? tabs : flattenTabs(tabs);
	const currentIndex = allTabs.findIndex(({ tabID }) => tabID === currentTabId);
	if (currentIndex === -1) return null;

	const nextTab = allTabs.slice(currentIndex + 1).find(({ permissionId, tabID }) => {
		const hasPermission = hasViewPermission(permissionId);
		// * Handle brand type is not RMN case to skip step
		const shouldSkip = isRmnBrand && SKIPPED_TABS_FOR_NOT_RMN.includes(tabID);
		return hasPermission && !shouldSkip;
	});

	return nextTab || 'last';
}
/* ====================== Next Accessible Tab Based on Permissions END ====================== */
