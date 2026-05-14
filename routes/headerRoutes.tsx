import React from 'react';
import { consumerBrandMenu, dashboardPagesMenu, publicPagesMenu } from '../menu';
import DashboardHeader from '../pages/_layout/_headers/DashboardHeader';
import DefaultHeader from '../pages/_layout/_headers/DefaultHeader';
import ManageHeader from '../pages/_layout/_headers/ManageHeader';
import GrowHeader from '../pages/_layout/_headers/GrowHeader';
import ModerationHeader from '../pages/_layout/_headers/ModerationHeader';
import DummyHeader from '../pages/_layout/_headers/DummyHeader';
import CurateHeader from '../pages/_layout/_headers/CurateHeader';
import MonetizeHeader from '../pages/_layout/_headers/MonetizeHeader';

const headers = [
	{ path: publicPagesMenu.login.path, element: null },
	{ path: publicPagesMenu.signUp.path, element: null },
	{ path: publicPagesMenu.page404.path, element: null },
	{ path: publicPagesMenu.page403.path, element: null },
	{ path: publicPagesMenu.verifyemail.path, element: null },
	{ path: publicPagesMenu.forgotPassword.path, element: null },
	{ path: publicPagesMenu.resetPassword.path, element: null },
	{ path: publicPagesMenu.docSignSuccess.path, element: null },
	{ path: publicPagesMenu.invitation.path, element: null, exact: true },
	{ path: publicPagesMenu.userInvitation.path, element: null, exact: true },
	{ path: publicPagesMenu.claimBrand.path, element: null, exact: true },
	{ path: publicPagesMenu.transferOwnership.path, element: null, exact: true },
	{ path: dashboardPagesMenu.build.path, element: null, exact: true },
	{ path: dashboardPagesMenu.brandPreview.path, element: null },
	{ path: dashboardPagesMenu.build.path, element: <DashboardHeader /> },
	{ path: dashboardPagesMenu.manage.path, element: <DummyHeader /> },
	{ path: dashboardPagesMenu.manage.subMenu.communities.path, element: <ManageHeader /> },
	{ path: `${dashboardPagesMenu.manage.subMenu.communities.path}/[id]`, element: null },
	{ path: dashboardPagesMenu.manage.subMenu.groups.path, element: <ManageHeader /> },
	{ path: `${dashboardPagesMenu.manage.subMenu.groups.path}/[id]`, element: null },
	{ path: dashboardPagesMenu.manage.subMenu.posts.path, element: <ManageHeader /> },
	{ path: dashboardPagesMenu.manage.subMenu.links.path, element: <ManageHeader /> },
	{ path: `${dashboardPagesMenu.manage.subMenu.posts.path}/[id]`, element: null },
	{
		path: `${dashboardPagesMenu.manage.subMenu.posts.path}/[id]/advanced-analytics`,
		element: null,
	},
	{ path: dashboardPagesMenu.manage.subMenu.comments.path, element: <ManageHeader /> },
	{ path: dashboardPagesMenu.manage.subMenu.users.path, element: <ManageHeader /> },
	{ path: dashboardPagesMenu.manage.subMenu.category.path, element: <ManageHeader /> },
	{ path: dashboardPagesMenu.moderate.path, element: <DummyHeader /> },
	{ path: `${dashboardPagesMenu.moderate.path}/*`, element: <ModerationHeader /> },
	{ path: dashboardPagesMenu.settings.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.profile.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.elements.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.manageBrandUsers.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.manageUserRoles.path, element: null },
	{ path: `${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}/[id]`, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.guidelines.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.persona.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.outboundCommunications.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.contract.path, element: null },
	// { path: dashboardPagesMenu.settings.subMenu.billing.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.dataSources.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.configuration.path, element: null },
	{ path: `${dashboardPagesMenu.settings.subMenu.configuration.path}/[id]`, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.sso.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.linkoutControls.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.playerControls.path, element: null },
	{ path: dashboardPagesMenu.settings.subMenu.guidedOnboardingControls.path, element: null },
	{ path: `${dashboardPagesMenu.settings.subMenu.managePermissions.path}/[id]`, element: null },
	// { path: dashboardPagesMenu.curate.path, element: <DummyHeader /> },
	// { path: `${dashboardPagesMenu.curate.path}/*`, element: <EngageEngineHeader /> },

	// Monetize
	{ path: dashboardPagesMenu.monetize.path, elment: null },
	{ path: dashboardPagesMenu.monetize.subMenu.programmatic.path, element: <MonetizeHeader /> },
	{ path: dashboardPagesMenu.monetize.subMenu.sponsorship.path, element: <MonetizeHeader /> },
	{ path: `${dashboardPagesMenu.monetize.subMenu.sponsorship.path}/[id]/*`, element: null },
	// Commented till we implement subscriptioin
	// { path: dashboardPagesMenu.monetize.subMenu.subscription.path, element: <MonetizeHeader /> },

	// Grow Section
	{ path: dashboardPagesMenu.grow.path, element: <GrowHeader /> },
	{ path: dashboardPagesMenu.grow.subMenu.onSite.path, element: <GrowHeader /> },
	{ path: dashboardPagesMenu.grow.subMenu.offSite.path, element: <GrowHeader /> },

	// Placement
	{ path: dashboardPagesMenu.grow.subMenu.placement.path, element: <GrowHeader /> },
	{ path: dashboardPagesMenu.grow.subMenu.style.path, element: null },
	{ path: `${dashboardPagesMenu.grow.subMenu.style.path}`, element: null },
	// Dynamic placement routes with no header
	{ path: `${dashboardPagesMenu.grow.subMenu.placement.path}/[id]/style`, element: null },
	{ path: `${dashboardPagesMenu.grow.subMenu.placement.path}/[id]/configure`, element: null },

	// Embed
	{ path: dashboardPagesMenu.grow.subMenu.preview.path, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.embed.path, element: <GrowHeader /> },
	{ path: `${dashboardPagesMenu.grow.subMenu.embed.path}/[id]`, element: null },

	// Email Communication
	{ path: dashboardPagesMenu.grow.subMenu.emailEditor.path, element: <GrowHeader /> },
	{ path: dashboardPagesMenu.grow.subMenu.emailDashboard.path, element: <GrowHeader /> },
	{ path: dashboardPagesMenu.grow.subMenu.emailCommunication.path, element: <GrowHeader /> },
	{ path: `${dashboardPagesMenu.grow.subMenu.emailCommunication.path}/[id]`, element: null },

	// Quests
	{ path: dashboardPagesMenu.grow.subMenu.quests.path, element: <GrowHeader /> },
	{ path: `${dashboardPagesMenu.grow.subMenu.quests.path}/*`, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.embed.path, element: <GrowHeader /> },
	{ path: `${dashboardPagesMenu.grow.subMenu.quests.path}/*`, element: null },

	// Off-Site
	{ path: dashboardPagesMenu.grow.subMenu.selectPosts.path, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.editPosts.path, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.additionalDetails.path, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.editAdditionalDetails.path, element: null },
	{ path: dashboardPagesMenu.grow.subMenu.customize.path, element: null },
	{ path: `${dashboardPagesMenu.grow.subMenu.offSite.path}/[id]`, element: null },
	{ path: `${dashboardPagesMenu.grow.subMenu.onSite.path}/[id]`, element: null },
	{ path: dashboardPagesMenu.monetize.subMenu.programmatic.path, element: <MonetizeHeader /> },
	// { path: dashboardPagesMenu.monetize.subMenu.subscription.path, element: <MonetizeHeader /> },
	{ path: dashboardPagesMenu.report.path, element: null },

	// Curate
	{ path: `${dashboardPagesMenu.curate.subMenu.activity.path}`, element: <CurateHeader /> },
	{ path: `${dashboardPagesMenu.curate.subMenu.importVideo.path}`, element: null },
	{ path: `${dashboardPagesMenu.curate.subMenu.socialImport.path}`, element: null },
	{ path: `${dashboardPagesMenu.curate.subMenu.upload.path}`, element: null },
	{ path: `${dashboardPagesMenu.curate.subMenu.clipIt.path}`, element: null },
	{ path: `${dashboardPagesMenu.curate.subMenu.viewPostDetails.path}`, element: null },
	{ path: `${dashboardPagesMenu.curate.subMenu.dlSocialImport.path}`, element: <CurateHeader /> },
	{ path: `${dashboardPagesMenu.curate.subMenu.activityLogs.path}`, element: <CurateHeader /> },
	{ path: `${dashboardPagesMenu.curate.subMenu.dlUploads.path}`, element: <CurateHeader /> },
	{ path: `${dashboardPagesMenu.curate.subMenu.dlClipIt.path}`, element: <CurateHeader /> },

	{ path: dashboardPagesMenu.report.path, elment: null },

	{ path: `/*`, element: <DefaultHeader /> },
];

export const getHeaderForBrandType = (brandType: undefined | number) => {
	if (brandType === 1) {
		return [
			{ path: consumerBrandMenu.consumerBrand.path, element: <ManageHeader /> },
			...headers,
		];
	}

	return headers;
};

export default headers;
