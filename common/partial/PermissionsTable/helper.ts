import { useOptionsStore } from '@providers/store';
import {
	IGroupedPermissions,
	IPermissionData,
	TMenu,
	TMenuItem,
	TModule,
	TPermission,
	TPermissionKey,
	TPermissionRes,
	TSubMenu,
} from './types';
import { dashboardPagesMenu } from '../../../menu';

export const ROLE_CREAION_CONFIG = {
	brand_assets: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Assets',
		resource: 'brand',
	},
	brand_categories: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Categories',
		resource: 'brand_categories',
	},
	brand_guidelines: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Guidelines',
		resource: 'brand_guidelines',
	},
	brand_persona: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Persona',
		resource: 'brand_persona',
	},
	brand_type: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Type',
		resource: 'brand_type',
	},
	brand_partners: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Consumer Brands',
		resource: 'associate_brands',
	},
	term_sheet: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Term Sheet',
		resource: 'agreement_details',
	},
	white_label_settings: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'White label settings',
		resource: 'white_label_settings',
	},
	sdk_integration: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'SDK Integration',
		resource: 'sdk_integration',
	},
	creators: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Creators',
		resource: 'creators',
	},
	community_members: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Community Members',
		resource: 'community_members',
	},
	group_members: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Group Members',
		resource: 'group_members',
	},
	plan: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Plan',
		resource: 'billing',
	},
	contract: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Contract',
		resource: 'agreement_details',
	},
	brands: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brands',
		resource: 'associate_brands',
	},
	communities: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Communities',
		resource: 'community',
	},
	groups: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Groups',
		resource: 'group',
	},
	posts: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Posts',
		resource: 'posts',
	},
	comments: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Comments',
		resource: 'comments',
	},
	category: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Category',
		resource: 'brand_categories',
	},
	links: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Links',
		resource: 'links',
	},
	activity: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Activity',
		resource: 'curate',
	},
	import: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Import',
		resource: 'import',
	},
	data_logs: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Activity Logs',
		resource: 'data_logs',
	},
	onsite: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'On Site',
		resource: 'onsite',
	},
	placement: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Placement',
		resource: 'placement',
	},
	offsite: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Off Site',
		resource: 'offsite',
	},
	quests: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Quests',
		resource: 'quests',
	},
	emails: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Emails',
		resource: 'emails',
	},
	content: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Content',
		resource: 'content',
	},
	user_requests: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'User Requests',
		resource: 'user_requests',
	},
	monetize: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Monetize',
		resource: 'monetize',
	},
	report: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Report',
		resource: 'report',
	},
	brand_profile: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Profile',
		resource: 'brand',
	},
	brand_elements: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Brand Elements',
		resource: 'brand',
	},
	manage_brand_users: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Manage Brand Users',
		resource: 'manage_brand_users',
	},
	manage_user_roles: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Manage User Roles',
		resource: 'manage_user_roles',
	},
	billing: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Billing',
		resource: 'billing',
	},
	data_sources: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Data Sources',
		resource: 'data_sources',
	},
	outbound_communications: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Outbound Communications',
		resource: 'outbound_communications',
	},
	ad_configuration: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Ad Configuration',
		resource: 'ad_configuration',
	},
	sso: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'SSO',
		resource: 'sso',
	},
	linkout_controls: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Linkout Controls',
		resource: 'linkout_controls',
	},
	player_controls: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Player & Feed Controls',
		resource: 'player_controls',
	},
	guided_onboarding_controls: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Guided Onboarding Controls',
		resource: 'player_controls',
	},
	wallet: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Wallet',
		resource: 'wallet',
	},
	subscription: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Subscription',
		resource: 'subscription',
	},
	sponsorship: {
		create: false,
		edit: false,
		delete: false,
		view: false,
		label: 'Sponsorship',
		resource: 'sponsorship',
	},
};

export const jointSelectionConfig: Record<string, TPermissionKey[]> = {
	brand_persona: ['create', 'edit', 'delete'],
	brand_type: ['create', 'edit', 'delete'],
	term_sheet: ['create', 'edit', 'delete'],
	outbound_communications: ['create', 'edit'],
	sdk_integration: ['create', 'edit', 'delete'],
	creators: ['edit', 'delete'],
	ai_creators: ['edit', 'delete'],
	community_members: ['edit', 'delete'],
	communities: ['edit', 'delete'],
	group_members: ['edit', 'delete'],
	groups: ['edit', 'delete'],
	plan: ['create', 'edit', 'delete'],
	contract: ['create', 'edit', 'delete'],
	users: ['create', 'edit'],
	activity: ['edit', 'delete'],
	import: ['create', 'edit', 'delete'],
	data_logs: ['create', 'edit', 'delete'],
	content: ['create', 'edit', 'delete'],
	user_requests: ['create', 'edit', 'delete'],
	billing: ['create', 'edit', 'delete'],
	ad_configuration: ['create', 'edit', 'delete'],
	player_controls: ['create', 'edit', 'delete'],
	guided_onboarding_controls: ['create', 'edit', 'delete'],
	monetize: ['create', 'edit', 'delete', 'view'],
	report: ['create', 'edit', 'delete', 'view'],
};

export const permissionConfig: Record<string, string[]> = {
	Build: [
		'brand_assets',
		'brand_categories',
		'brand_guidelines',
		'brand_persona',
		'brand_type',
		'brand_partners',
		'term_sheet',
		'brand_community',
		'white_label_settings',
		'outbound_communications',
		'sdk_integration',
		'creators',
		'ai_creators',
		'community_members',
		'group_members',
		'plan',
		'contract',
	],
	Manage: [
		'brands',
		'communities',
		'groups',
		'posts',
		'comments',
		'users',
		'category',
		'avatar',
		'links',
	],
	Curate: ['activity', 'import', 'data_logs'],
	Grow: ['onsite', 'placement', 'offsite', 'quests', 'emails', 'irl_event'],
	Moderate: ['content', 'user_requests'],
	Monetize: ['monetize', 'subscription', 'sponsorship'],
	Report: ['report'],
	Settings: [
		'brand_profile',
		'brand_elements',
		'manage_brand_users',
		'manage_user_roles',
		'brand_guidelines',
		'brand_persona',
		'contract',
		'billing',
		'data_sources',
		'outbound_communications',
		'ad_configuration',
		'sso',
		'linkout_controls',
		'player_controls',
		'guided_onboarding_controls',
		'wallet',
	],
};

export const groupPermissions = (
	permissions: IPermissionData | null,
	config: Record<string, string[]>,
): IGroupedPermissions => {
	if (!permissions) return {};

	const grouped: IGroupedPermissions = {};

	Object.entries(config).forEach(([group, keys]) => {
		keys.forEach((key) => {
			if (permissions[key]) {
				if (!grouped[group]) grouped[group] = {};
				grouped[group][key] = permissions[key];
			}
		});
	});

	return grouped;
};

export function capitalizeFirstLetter(str: string) {
	if (!str) return '';
	return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ASIDE MENU Each : Submodule's(includes submenu) view permission is checked, and if none are granted, the Module(Page) is removed from the list. */
export function getAllowedPermissionGroups(
	permissions: Record<string, TPermission>, // Maps permission keys to permission objects
	config: Record<string, string[]>, // Maps group names to permission keys
): string[] {
	if (!permissions || Object.keys(permissions).length === 0) {
		return ['Brand Preview', 'Payment Success'];
	}

	const allowedGroups: string[] = []; // Groups with at least one viewable permission
	const alwaysAllowedGroups = ['Brand Preview', 'Payment Success']; // Default allowed groups

	Object.entries(config).forEach(([groupName, permissionKeys]) => {
		const canView = permissionKeys.some((key) => {
			const permission = permissions[key];
			return permission && permission.view;
		});

		// * Handle special case for 'Manage > Users' menu
		if (groupName === 'Build' && !allowedGroups.includes('Manage')) {
			if (
				permissions.creators.view ||
				permissions.community_members.view ||
				permissions.group_members.view
			) {
				allowedGroups.push('Manage');
			}
		}

		// General case for other menu
		if (permissionKeys && !allowedGroups.includes(groupName)) {
			if (canView) {
				allowedGroups.push(groupName);
			}
		}
	});

	return [...allowedGroups, ...alwaysAllowedGroups]; // Merge dynamic and default groups
}

// Utility: Check if any permission is allowed for a module
const hasAnyPermission = (permissions: TPermission): boolean => {
	// return Object.values(permissions).some(Boolean);
	return permissions.view;
};

// Filter menu object based on permissions
export const filterMenuByPermissions = (menu: TMenu, permissions: TPermissionRes): TMenu => {
	const filteredMenu: TMenu = {};
	Object.entries(menu).reduce((acc, [key, menuItem]) => {
		if (menuItem.subMenu) {
			const filteredSubMenu = Object.entries(menuItem.subMenu).reduce(
				(subAcc, [subKey, subItem]) => {
					if (subItem.permissionId) {
						const permission = permissions[subItem.permissionId];
						if (permission && hasAnyPermission(permission)) {
							subAcc[subKey] = subItem;
						}
					}
					return subAcc;
				},
				{} as Record<string, TMenuItem>,
			);

			if (Object.keys(filteredSubMenu).length > 0) {
				acc[key] = {
					...menuItem,
					subMenu: filteredSubMenu,
				};
			} else if (menuItem.permissionId) {
				const permission = permissions[menuItem.permissionId];
				if (permission && hasAnyPermission(permission)) {
					acc[key] = menuItem;
				}
			}
		}
		return acc;
	}, filteredMenu);

	return filteredMenu;
};

// Filter subMenus based on permissions
export function filterSubMenuByPermissions(
	module: TModule,
	subMenu: TSubMenu,
	permissions: IPermissionData,
): TSubMenu {
	const keys = permissionConfig[module];

	// Step 1: Filter keys that have corresponding permissions with view = true
	const validKeys = keys.filter((key) => {
		return permissions[key] && permissions[key].view === true;
	});

	// Step 2: Filter subMenus based on permissionId and valid view permission
	const filtered: TSubMenu = {};

	Object.entries(subMenu).forEach(([key, menu]) => {
		const permissionKey = menu.permissionId;

		// * Handle special case for 'Manage > Users' module
		if (module === 'Manage' && permissionKey === 'users') {
			if (
				permissions.creators.view ||
				permissions.community_members.view ||
				permissions.group_members.view
			) {
				filtered[key] = menu;
			}
		}

		// General case for other modules
		if (
			permissionKey &&
			validKeys.includes(permissionKey) &&
			permissions[permissionKey]?.view
		) {
			filtered[key] = menu;
		}
	});

	return filtered;
}

// Check all aside menu with permissions config and return first group which have view permission
export function getFirstViewPage() {
	const allPermissions = useOptionsStore.getState()?.permissions;
	const grouped = groupPermissions(allPermissions, permissionConfig);

	const targetGroup = Object.entries(grouped).find(([, resourcePermissions]) =>
		Object.values(resourcePermissions).some((permission) => permission.view),
	)?.[0];

	if (!targetGroup) return null;

	const matchedMenu = Object.values(dashboardPagesMenu).find(
		({ permissionId }) => permissionId === targetGroup,
	);

	if (!matchedMenu) {
		return null;
	}
	if (matchedMenu.path.startsWith('/')) {
		return matchedMenu.path;
	}
	return `/${matchedMenu.path}`;
}
