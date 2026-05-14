import { consumerBrandMenu, dashboardPagesMenu } from '../menu';

export function checkPermissions(
	pathname: string,
	permissions: { [key: string]: { [key: string]: { view: boolean } } },
	redirectTo: (path: string) => void,
) {
	// * BUILD PAGE
	if (
		pathname === dashboardPagesMenu.build.path &&
		Object.values(permissions.Build).every((permission) => !permission.view)
	) {
		redirectTo('/403');
		return;
	}

	// * MANAGE PAGE
	if (
		pathname === `/${dashboardPagesMenu.manage.path}` &&
		Object.values(permissions.Manage).every((permission) => !permission.view) &&
		// * Handle special case for 'Manage > Users' module
		!permissions.Build.creators.view &&
		!permissions.Build.community_members.view &&
		!permissions.Build.group_members.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${consumerBrandMenu.consumerBrand.path}` &&
		!permissions.Manage.brands.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		(pathname === `/${dashboardPagesMenu.manage.subMenu.communities.path}` ||
			pathname.startsWith(`/${dashboardPagesMenu.manage.subMenu.communities.path}`)) &&
		!permissions.Manage.communities.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		(pathname === `/${dashboardPagesMenu.manage.subMenu.groups.path}` ||
			pathname.startsWith(`/${dashboardPagesMenu.manage.subMenu.groups.path}`)) &&
		!permissions.Manage.groups.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		(pathname === `/${dashboardPagesMenu.manage.subMenu.posts.path}` ||
			pathname.startsWith(`/${dashboardPagesMenu.manage.subMenu.posts.path}`)) &&
		!permissions.Manage.posts.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.manage.subMenu.comments.path}` &&
		!permissions.Manage.comments.view
	) {
		redirectTo('/403');
		return;
	}
	// * Handle special case for 'Manage > Users' module
	if (
		pathname === `/${dashboardPagesMenu.manage.subMenu.users.path}` &&
		!permissions.Build.creators.view &&
		!permissions.Build.community_members.view &&
		!permissions.Build.group_members.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.manage.subMenu.category.path}` &&
		!permissions.Manage.category.view
	) {
		redirectTo('/403');
		return;
	}

	// * ENGAGE PAGES
	// if (
	// 	pathname.startsWith(`/${dashboardPagesMenu.curate.path}`) &&
	// 	Object.values(permissions.Curate).every((permission) => !permission.view)
	// ) {
	// 	redirectTo('/403');
	// 	return;
	// }
	// if (
	// 	pathname === `/${dashboardPagesMenu.curate.subMenu.activity.path}` &&
	// 	!permissions.Curate.activity.view
	// ) {
	// 	redirectTo('/403');
	// 	return;
	// }
	// ! CHANGE IT LATER AS PER CURATE PATH AND KEY START
	// if (
	// 	pathname.startsWith(`/${dashboardPagesMenu.curate.subMenu.importVideo.path}`) &&
	// 	!permissions.Curate.import.view
	// ) {
	// 	redirectTo('/403');
	// 	return;
	// }
	// if (
	// 	pathname.startsWith(`/${dashboardPagesMenu.curate.subMenu.dataLogs.path}`) &&
	// 	!permissions.Curate.data_logs.view
	// ) {
	// 	redirectTo('/403');
	// 	return;
	// }
	// ! CHANGE IT LATER AS PER CURATE PATH AND KEY END

	// * GROW PAGES
	if (
		pathname.startsWith(`/${dashboardPagesMenu.grow.path}`) &&
		Object.values(permissions.Grow).every((permission) => !permission.view)
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.grow.subMenu.onSite.path}`) &&
		!permissions.Grow.onsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.grow.subMenu.offSite.path}`) &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.grow.subMenu.quests.path}`) &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}

	// * offsite submenu
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.selectPosts}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.editPosts}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.editPosts}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.additionalDetails}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.editAdditionalDetails}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.customize}` &&
		!permissions.Grow.offsite.view
	) {
		redirectTo('/403');
		return;
	}

	// * onsite submenu
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.preview}` &&
		!permissions.Grow.onsite.view
	) {
		redirectTo('/403');
		return;
	}

	// * quests submenu
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.quests.createSteps.objective}` &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.quests.createSteps.settings}` &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.quests.createSteps.requirements}` &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.quests.createSteps['budget-reward']}` &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname === `/${dashboardPagesMenu.grow.subMenu.quests.createSteps['review-activate']}` &&
		!permissions.Grow.quests.view
	) {
		redirectTo('/403');
		return;
	}

	// * MODERATE PAGES
	if (
		pathname.startsWith(`/${dashboardPagesMenu.moderate.path}`) &&
		Object.values(permissions.Moderate).every((permission) => !permission.view)
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.moderate.subMenu.contentModeration.path}`) &&
		!permissions.Moderate.content.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.moderate.subMenu.userRequests.path}`) &&
		!permissions.Moderate.user_requests.view
	) {
		redirectTo('/403');
		return;
	}

	/* -------------------- MONETIZE PAGES -------------------- */
	if (
		pathname.startsWith(`/${dashboardPagesMenu.monetize.subMenu.sponsorship.path}`) &&
		!permissions.Monetize.sponsorship.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(
			`/${dashboardPagesMenu.monetize.subMenu.sponsorshipConfiguration.path}`,
		) &&
		!permissions.Monetize.sponsorship.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(
			`/${dashboardPagesMenu.monetize.subMenu.sponsorshipConfigurationContentPriority.path}`,
		) &&
		!permissions.Monetize.sponsorship.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(
			`/${dashboardPagesMenu.monetize.subMenu.sponsorshipConfigurationContentPriorityReview.path}`,
		) &&
		!permissions.Monetize.sponsorship.view
	) {
		redirectTo('/403');
		return;
	}

	// * REPORT PAGES
	if (
		pathname.startsWith(`/${dashboardPagesMenu.report.path}`) &&
		Object.values(permissions.Report).every((permission) => !permission.view)
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.report.path}`) &&
		!permissions.Report.report.view
	) {
		redirectTo('/403');
		return;
	}

	// * SETTINGS PAGES
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.path}`) &&
		Object.values(permissions.Settings).every((permission) => !permission.view)
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.profile.path}`) &&
		!permissions.Settings.brand_profile.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.elements.path}`) &&
		!permissions.Settings.brand_elements.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.manageBrandUsers.path}`) &&
		!permissions.Settings.manage_brand_users.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}`) &&
		!permissions.Settings.manage_user_roles.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.guidelines.path}`) &&
		!permissions.Settings.brand_guidelines.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.persona.path}`) &&
		!permissions.Settings.brand_persona.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(
			`/${dashboardPagesMenu.settings.subMenu.outboundCommunications.path}`,
		) &&
		!permissions.Settings.outbound_communications.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.contract.path}`) &&
		!permissions.Settings.contract.view
	) {
		redirectTo('/403');
		return;
	}
	// if (
	// 	pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.billing.path}`) &&
	// 	!permissions.Settings.billing.view
	// ) {
	// 	redirectTo('/403');
	// 	return;
	// }
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.dataSources.path}`) &&
		!permissions.Settings.data_sources.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.configuration.path}`) &&
		!permissions.Settings.ad_configuration.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.sso.path}`) &&
		!permissions.Settings.sso.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(`/${dashboardPagesMenu.settings.subMenu.playerControls.path}`) &&
		!permissions.Settings.player_controls.view
	) {
		redirectTo('/403');
		return;
	}
	if (
		pathname.startsWith(
			`/${dashboardPagesMenu.settings.subMenu.guidedOnboardingControls.path}`,
		) &&
		!permissions.Settings.guided_onboarding_controls.view
	) {
		redirectTo('/403');
	}
}
