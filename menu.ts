export const subMenus = {
	curate: 'curate',
	activity: 'curate/activity',
	dataLogs: 'curate/data-logs',
	dlSocialImport: 'curate/data-logs/social-import',
	dlUploads: 'curate/data-logs/uploads',
	dlClipIt: 'curate/data-logs/clip-it',
	importVideo: 'curate/activity/import-videos',
	socialImport: 'curate/activity/import-videos/social-import',
	uploads: 'curate/activity/import-videos/uploads',
	clipIt: 'curate/activity/import-videos/clip-it',
	viewPostDetails: 'curate/activity/view-post-details',
	emailDashboard: 'grow/email/dashboard',
	emailCommunications: 'grow/email/communications',
	placement: 'grow/on-site/placement',
	embed: 'grow/on-site/embed',
	presets: 'settings/configuration',
};

export const consumerBrandMenu = {
	consumerBrand: {
		id: 'brands',
		text: 'Brands',
		path: 'manage/brands',
		icon: 'CardTravel',
		permissionId: 'brands',
	},
};

export const dashboardPagesMenu = {
	build: {
		id: 'build',
		text: 'Build',
		path: '/',
		icon: 'Dashboard',
		subMenu: null,
		permissionId: 'Build',
	},

	manage: {
		id: 'manage',
		text: 'Manage',
		path: 'manage',
		icon: 'BubbleChart',
		trackId: 'CommunitiesSectionOpened',
		permissionId: 'Manage',
		subMenu: {
			communities: {
				id: 'communities',
				text: 'Communities',
				path: 'manage/communities',
				icon: 'Groups',
				permissionId: 'communities',
				trackId: 'CommunitiesSectionOpened',
			},
			groups: {
				id: 'groups',
				text: 'Groups',
				path: 'manage/groups',
				icon: 'Moderators',
				permissionId: 'groups',
				// trackId: 'LoopsSectionOpened',
			},
			posts: {
				id: 'posts',
				text: 'Posts',
				path: 'manage/posts',
				icon: 'Vibration',
				permissionId: 'posts',
				// trackId: 'PostSectionOpened',
			},
			comments: {
				id: 'comments',
				text: 'Comments',
				path: 'manage/comments',
				icon: 'Comment',
				permissionId: 'comments',
				// trackId: 'CommentsSectionOpened',
			},
			users: {
				id: 'users',
				text: 'Users',
				path: 'manage/users',
				icon: 'People',
				permissionId: 'users',
				// trackId: 'UserSectionOpened',
			},
			category: {
				id: 'category',
				text: 'Category',
				path: 'manage/category',
				icon: 'Category',
				permissionId: 'category',
				// trackId: 'CategorySectionOpened',
			},
			links: {
				id: 'links',
				text: 'Links',
				path: 'manage/links',
				icon: 'Link',
				permissionId: 'links',
			},
			// avatar: {
			// 	id: 'avatar',
			// 	text: 'Avatar',
			// 	path: 'manage/avatar',
			// 	icon: 'AccountCircle',
			// 	permissionId: 'avatar',
			// 	trackId: 'AvatarSectionOpened',
			// },
		},
	},

	curate: {
		id: 'curate',
		text: 'Curate',
		path: subMenus.curate,
		icon: 'AutoFixHigh',
		trackId: 'CurateSectionOpened',
		permissionId: 'Curate',
		subMenu: {
			activity: {
				id: 'activity',
				text: 'Activity',
				path: subMenus.activity,
				icon: 'DynamicForm',
				permissionId: 'activity',
			},
			activityLogs: {
				id: 'data-logs',
				text: 'Activity Logs',
				path: subMenus.dataLogs,
				icon: 'Restore',
				permissionId: 'activity_logs',
			},
			importVideo: {
				id: 'importVideo',
				text: 'Import Videos',
				path: subMenus.importVideo,
				icon: 'DynamicForm',
				hide: true,
				permissionId: 'import_video',
			},
			socialImport: {
				id: 'socialImport',
				text: 'Social Import',
				path: subMenus.socialImport,
				icon: 'DynamicForm',
				hide: true,
				permissionId: 'social_import',
			},
			upload: {
				id: 'upload',
				text: 'Direct Import',
				path: subMenus.uploads,
				icon: 'DynamicForm',
				hide: true,
				permissionId: 'upload',
			},
			clipIt: {
				id: 'clip-it',
				text: 'ClipIt',
				path: subMenus.clipIt,
				icon: 'DynamicForm',
				hide: true,
				permissionId: 'clipit',
			},
			viewPostDetails: {
				id: 'view-post-details',
				text: 'Video Post Details',
				path: subMenus.viewPostDetails,
				hide: true,
				permissionId: 'video_post_details',
			},
			dlSocialImport: {
				id: 'import-social-import',
				text: 'Social Import',
				path: subMenus.dlSocialImport,
				icon: 'ImportantDevices',
				hide: true,
				permissionId: 'data_logs',
			},
			dlUploads: {
				id: 'import-upload',
				text: 'Social Import',
				path: subMenus.dlUploads,
				icon: 'ImportantDevices',
				hide: true,
				permissionId: 'data_logs',
			},
			dlClipIt: {
				id: 'import-clipit',
				text: 'Social Import',
				path: subMenus.dlClipIt,
				icon: 'ImportantDevices',
				hide: true,
				permissionId: 'data_logs',
			},
		},
	},

	grow: {
		id: 'grow',
		text: 'Grow',
		path: 'grow',
		icon: 'CustomVideoCommerce',
		permissionId: 'Grow',
		subMenu: {
			onSite: {
				id: 'on-site',
				text: 'On Site',
				path: 'grow/on-site',
				icon: 'CodeOff',
				permissionId: 'onsite',
			},
			offSite: {
				id: 'off-site',
				text: 'Off Site',
				path: 'grow/off-site',
				icon: 'CustomAdCreative',
				permissionId: 'offsite',
			},
			quests: {
				id: 'quests',
				text: 'Quests',
				path: 'grow/quests',
				icon: 'CustomQuests',
				permissionId: 'quests',
				hide: true,
				createSteps: {
					objective: {
						id: 'objective',
						text: 'Objective',
						path: 'grow/quests/create/objective',
					},
					settings: {
						id: 'settings',
						text: 'Settings',
						path: 'grow/quests/create/settings',
					},
					requirements: {
						id: 'requirements',
						text: 'Requirements',
						path: 'grow/quests/create/requirements',
					},
					'budget-reward': {
						id: 'budget-reward',
						text: 'Budget & Reward',
						path: 'grow/quests/create/budget-reward',
					},
					'review-activate': {
						id: 'review-activate',
						text: 'Review & Activate',
						path: 'grow/quests/create/review-activate',
					},
				},
			},
			emailEditor: {
				id: 'email-editor',
				text: 'Email',
				path: 'grow/email',
				icon: 'Email',
				permissionId: 'emails',
			},
			emailDashboard: {
				id: 'email-dashboard',
				text: 'Email Dashboard',
				path: subMenus.emailDashboard,
				icon: 'Email',
				hide: true,
			},
			emailCommunication: {
				id: 'email-communications',
				text: 'Email Communications',
				path: subMenus.emailCommunications,
				icon: 'Email',
				hide: true,
			},
			selectPosts: {
				id: 'select-posts',
				text: 'Select Posts',
				path: 'grow/off-site/select-posts',
				hide: true,
			},
			editPosts: {
				id: 'edit-posts',
				text: 'Edit Posts',
				path: 'grow/off-site/edit-posts',
				hide: true,
			},
			additionalDetails: {
				id: 'additional-details-select',
				text: 'Additional Details',
				path: 'grow/off-site/select-posts/additional-details',
				hide: true,
			},
			editAdditionalDetails: {
				id: 'additional-details-edit',
				text: 'Additional Details',
				path: 'grow/off-site/edit-posts/additional-details',
				hide: true,
			},
			customize: {
				id: 'customize',
				text: 'Customize',
				path: 'grow/off-site/select-posts/additional-details/customize',
				hide: true,
			},
			preview: {
				id: 'on-site',
				text: 'Preview',
				path: 'grow/on-site/embed/preview',
				hide: true,
			},
			placement: {
				id: 'placement',
				text: 'Placement',
				path: subMenus.placement,
				permissionId: 'placement',
				hide: true,
			},
			style: {
				id: 'style',
				text: 'Style',
				path: 'grow/on-site/placement/[id]/style',
				permissionId: 'style',
				hide: true,
			},
			configure: {
				id: 'configure',
				text: 'Configuration',
				path: 'grow/on-site/placement/[id]/configure',
				permissionId: 'configure',
				hide: true,
			},
			embed: {
				id: 'embed',
				text: 'Embed',
				path: subMenus.embed,
				permissionId: 'embed',
				hide: true,
			},
		},
	},

	moderate: {
		id: 'moderate',
		text: 'Moderate',
		path: 'moderate',
		icon: 'Checklist',
		permissionId: 'Moderate',
		subMenu: {
			contentModeration: {
				id: 'contentModeration',
				text: 'Content Moderation',
				path: 'moderate/content-moderation',
				icon: 'Vibration',
				permissionId: 'content',
			},
			userRequests: {
				id: 'userRequests',
				text: 'User Requests',
				path: 'moderate/user-requests',
				icon: 'Group',
				permissionId: 'user_requests',
			},
		},
	},

	monetize: {
		id: 'monetize',
		text: 'Monetize',
		path: 'monetize',
		icon: 'MonetizationOn',
		permissionId: 'Monetize',
		subMenu: {
			programmatic: {
				id: 'programmatic',
				text: 'Programmatic',
				path: 'monetize/programmatic',
				icon: 'HomeRepairService',
				permissionId: 'monetize',
			},
			sponsorship: {
				id: 'sponsorship',
				text: 'Sponsorship',
				path: 'monetize/sponsorship',
				icon: 'Groups',
				permissionId: 'sponsorship',
			},
			// subscription: {
			// 	id: 'subscription',
			// 	text: 'Subscription',
			// 	path: 'monetize/subscription',
			// 	icon: 'MonetizationOn',
			// 	permissionId: 'subscription',
			// },
			sponsorshipConfiguration: {
				id: 'sponsorshipConfiguration',
				text: 'Configuration',
				path: 'monetize/sponsorship/configuration',
				permissionId: 'sponsorship',
				hide: true,
			},
			sponsorshipConfigurationContentPriority: {
				id: 'sponsorshipConfigurationContentPriority',
				text: 'Content Priority',
				path: 'monetize/sponsorship/configuration/content-priority',
				permissionId: 'sponsorship',
				hide: true,
			},
			sponsorshipConfigurationContentPriorityReview: {
				id: 'sponsorshipConfigurationContentPriorityReview',
				text: 'Review',
				path: 'monetize/sponsorship/configuration/content-priority/review',
				permissionId: 'sponsorship',
				hide: true,
			},
			// subscription: {
			// 	id: 'subscription',
			// 	text: 'Subscription',
			// 	path: 'monetize/subscription',
			// 	icon: 'MonetizationOn',
			// 	permissionId: 'subscription',
			// },
		},
	},

	report: {
		id: 'report',
		text: 'Report',
		path: 'report',
		icon: 'Insights',
		permissionId: 'Report',
		subMenu: null,
	},

	settings: {
		id: 'settings',
		text: 'Settings',
		path: 'settings',
		icon: 'Settings',
		permissionId: 'Settings',
		subMenu: {
			profile: {
				id: 'profile',
				text: 'Brand Profile',
				path: 'settings/profile',
				permissionId: 'brand_profile',
			},
			elements: {
				id: 'elements',
				text: 'Brand Elements',
				path: 'settings/elements',
				permissionId: 'brand_elements',
			},
			manageBrandUsers: {
				id: 'manageBrandUsers',
				text: 'Manage Brand Users',
				path: 'settings/manage-brand-users',
				permissionId: 'manage_brand_users',
			},
			manageUserRoles: {
				id: 'manageUserRoles',
				text: 'Manage User Roles',
				path: 'settings/manage-user-roles',
				permissionId: 'manage_user_roles',
			},
			managePermissions: {
				id: 'managePermissions',
				text: 'Manage Permissions',
				path: 'settings/manage-user-roles/permissions',
				hide: true,
			},
			guidelines: {
				id: 'guidelines',
				text: 'Brand Guidelines',
				path: 'settings/guidelines',
				permissionId: 'brand_guidelines',
			},
			persona: {
				id: 'persona',
				text: 'Brand Persona',
				path: 'settings/persona',
				permissionId: 'brand_persona',
			},
			outboundCommunications: {
				id: 'outboundCommunications',
				text: 'Outbound Communications',
				path: 'settings/outbound-communications',
				permissionId: 'outbound_communications',
			},
			contract: {
				id: 'contract',
				text: 'contract',
				path: 'settings/contract',
				permissionId: 'contract',
			},
			// billing: {
			// 	id: 'billing',
			// 	text: 'billing',
			// 	path: 'settings/billing',
			// 	permissionId: 'billing',
			// },
			dataSources: {
				id: 'data-sources',
				text: 'Data Sources',
				path: 'settings/data-sources',
				permissionId: 'data_sources',
			},
			configuration: {
				id: 'configuration',
				text: 'Ad Configuration',
				path: 'settings/configuration',
				permissionId: 'ad_configuration',
			},
			sso: {
				id: 'sso',
				text: 'Setup Single Sign On (SSO)',
				path: 'settings/sso',
				permissionId: 'sso',
			},
			playerControls: {
				id: 'playerControls',
				text: 'Player Controls',
				path: 'settings/player-controls',
				permissionId: 'player_controls',
			},
			linkoutControls: {
				id: 'linkoutControls',
				text: 'Linkout Controls',
				path: 'settings/linkout-controls',
				permissionId: 'player_controls', // Todo: update permissionId before going live
			},
			guidedOnboardingControls: {
				id: 'guidedOnboardingControls',
				text: 'Guided Onboarding Controls',
				path: 'settings/guided-onboarding-controls',
				permissionId: 'guided_onboarding_controls',
			},
		},
	},

	/* Default Allowed Routes */
	brandPreview: {
		id: 'brand-preview',
		text: 'Brand Preview',
		path: 'brand-preview',
		permissionId: 'Brand Preview',
		hide: true,
	},

	paymentSuccess: {
		id: 'payment-success',
		text: 'Payment Success',
		path: 'payment-success',
		permissionId: 'Payment Success',
		hide: true,
	},
};

export const publicPagesMenu = {
	auth: {
		id: 'auth',
		text: 'Auth Pages',
		icon: 'Extension',
	},
	login: {
		id: 'login',
		text: 'Login',
		path: 'login',
		icon: 'Login',
	},
	signUp: {
		id: 'signUp',
		text: 'Sign Up',
		path: 'signup',
		icon: 'PersonAdd',
	},
	verifyemail: {
		id: 'verify-email',
		text: 'Verify Email',
		path: 'verify-email',
	},
	forgotPassword: {
		id: 'forgot-password',
		text: 'Forgot Password',
		path: 'forgot-password',
	},
	resetPassword: {
		id: 'reset-password',
		text: 'Reset Password',
		path: 'reset-password',
	},
	docSignSuccess: {
		id: 'doc-sign-success',
		text: 'Doc Sign Success',
		path: 'doc-sign-success',
	},
	page404: {
		id: 'Page404',
		text: '404 Page',
		path: '404',
		icon: 'ReportGmailerrorred',
	},
	page403: {
		id: 'Page403',
		text: '403 Page',
		path: '403',
	},
	invitation: {
		id: 'invitation',
		text: 'Invitation',
		path: 'invitation',
	},
	userInvitation: {
		id: 'user-invitation',
		text: 'User Invitation',
		path: 'user/invitation',
	},
	claimBrand: {
		id: 'claim-brand',
		text: 'Claim Brand',
		path: 'claim-brand',
	},
	transferOwnership: {
		id: 'transfer-ownership',
		text: 'Transfer ownership',
		path: 'transfer-ownership',
	},
};

export const productsMenu = {
	companyA: { id: 'companyA', text: 'Company A', path: 'grid-pages/products', subMenu: null },
	companyB: { id: 'companyB', text: 'Company B', path: '/', subMenu: null },
	companyC: { id: 'companyC', text: 'Company C', path: '/', subMenu: null },
	companyD: { id: 'companyD', text: 'Company D', path: '/', subMenu: null },
};

// Returns a modified menu based on the brand type. If brandType is 1, merges additional sub-menu items; otherwise, returns the default dashboard menu.
export const getMenuForBrandType = (brandType: undefined | number) => {
	if (brandType === 1) {
		return {
			...dashboardPagesMenu,
			manage: {
				...dashboardPagesMenu.manage,
				subMenu: {
					...consumerBrandMenu,
					...dashboardPagesMenu.manage.subMenu,
				},
			},
		};
	}

	return dashboardPagesMenu;
};
