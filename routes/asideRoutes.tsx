import React from 'react';
import dynamic from 'next/dynamic';
import { dashboardPagesMenu, publicPagesMenu } from '../menu';

const DefaultAside = dynamic(() => import('../pages/_layout/_asides/DefaultAside'));

const asides = [
	{ path: publicPagesMenu.login.path, element: null, exact: true },
	{ path: publicPagesMenu.signUp.path, element: null, exact: true },
	{ path: publicPagesMenu.verifyemail.path, element: null, exact: true },
	{ path: publicPagesMenu.page404.path, element: null, exact: true },
	{ path: publicPagesMenu.forgotPassword.path, element: null, exact: true },
	{ path: publicPagesMenu.resetPassword.path, element: null, exact: true },
	{ path: publicPagesMenu.docSignSuccess.path, element: null, exact: true },
	{ path: publicPagesMenu.invitation.path, element: null, exact: true },
	{ path: publicPagesMenu.userInvitation.path, element: null, exact: true },
	{ path: publicPagesMenu.claimBrand.path, element: null, exact: true },
	{ path: publicPagesMenu.transferOwnership.path, element: null, exact: true },
	{ path: dashboardPagesMenu.brandPreview.path, element: null, exact: true },
	// { path: '/*', element: <DefaultAside />, exact: true }, // BEFORE IMPLEMENT BRAND_ID IN ROUTE
	{ path: '/[brand-id]/*', element: <DefaultAside />, exact: true },
];

export default asides;
