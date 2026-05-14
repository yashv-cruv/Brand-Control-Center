const routes = {
	validateEmail: '/brand/registration/validate_email',
	subdomainSuggestion: '/brand/registration/subdomain_suggestion',
	validateSubdomain: '/brand/registration/validate_subdomain',
	validateUsername: '/brand_profile/validate_username',
	validatePhoneNumber: '/brand_profile/validate_phone_number',
	checkCbToBrandUpgrade: '/brand_profile/check_cb_to_brand_upgrade',
	registration: '/auth/registration',
	loginByEmail: '/auth/signin',
	logout: 'auth/signout',
	brandSwitch: '/auth/switch',
	ssoSigninup: '/auth/signinup',
	getAuthURL: '/auth/authorisationurl',
	authRefreshToken: '/auth/session/refresh',
	requestResetPasswordEmail: '/auth/user/password/reset/token',
	newResetPassword: '/auth/user/password/reset',
	resetPassword: '/brand/reset_password',
	verifyEmailToken: '/brand/verify_email_token',
	verifyTokenResetPassword: '/brand/verify_token_reset_password', // !Deprecated
	setWhiteLabel: '/brand/set_white_label', // ! Deprecated
	brandElements: '/brand_elements',
	fetchMetaData: '/fetch_meta_data',
	validateURL: '/validate_url',
	fetchBrandData: '/fetch_brand_data',
	fonts: '/fonts',
	signedUrl: '/signed_url',
	brandDetails: '/brand_details',
	adConfigs: '/brand_details/ad_configs',
	adPresets: '/brand_details/ad_presets',
	playerControls: '/brand_details/player_control',
	guidedOnboardingControls: '/brand_details/guided_onboarding',
	linkoutControls: '/brand_details/linkout_controls',
	subscriptionDetails: '/brand/subscription_details',
	subscriptionTableDetails: '/brand/subscription_table_details',
	agreement: '/brand/agreement',
	agreementDetails: '/brand/agreement_details',
	agreementAccept: '/brand/contract/accept',
	agreementStatus: '/brand/agreement_status',
	offlineAgreement: '/brand/offline-agreement',
	termsAccept: '/brand_user_agreement/accept',
	brandShare: '/brand/share',
	ksCbPendingRequests: '/brand/ks_cb_pending_requests',
	ksCbRequestHistory: '/brand/ks_cb_request_history',
	ksCbRequestAction: '/brand/ks_cb_request_action',
	communityMemberRequests: '/brand/community_member_requests',
	communityMemberReqAction: 'brand/community_member_requests_action',
	groupMemberRequests: '/brand/group_member_requests',
	gorupMemberReqAction: '/brand/group_member_requests_action',
	userRequestsAutoAccept: '/brand_details/user_auto_accept_request',
	usernameSuggestion: '/suggestion/username',
	bccCbInvite: '/brand/bcc_cb_invite',
	getCommunities: '/communities',
	changeCommunitiesOrder: '/communities_order',
	getBrandProfile: '/brand_profile',
	loginIntoAdreels: '/bcc/login',
	suggestCategories: '/suggest_categories',
	brandCategories: '/upsert_categories',
	brandCategoryList: '/category/list',
	brandGuidelines: '/brand_guidelines',
	community: '/community',
	communityLeave: '/community/leave',
	createCommunity: '/community/create',
	generateCommunityHandle: '/community/handle_suggestion',
	validateCommunityHandle: '/community/validate_handle',
	getCommunityMembers: '/community/members',
	addCommunityMembers: '/community/add_users',
	addCommunityModerators: '/community/add_moderators',
	brandUsers: '/brand_users',
	usersBrand: '/get_user_brands',
	cbksAction: '/brand/cb_ks_action',
	brandSettings: '/brand_settings',
	getAICommunityBuilders: '/ds/ds-backend/api/v1/ai-cb/data',
	updateAICommunityBuilders: '/ds/ds-backend/api/v1/ai-cb/update',
	suggestPersona: '/suggest_persona',
	brandPersona: '/brand_persona', // ! Deprecated
	getEmbedList: '/embeds',
	embed: '/embed',
	associatedBrands: '/associated_brands',
	searchBrands: '/search/brands',
	associateBrands: '/associate_brands',
	associateBrandsStatistics: '/associate_brands/statistics',
	createConsumer: '/ds/bcc_brand/create',
	bccCbMemberInvite: '/brand/add_community_members',
	bccCbCollaboratorInvite: '/brand/add_loop_collaborators',
	getLoops: '/loops',
	getCommunityLoops: '/community/loops',
	getInvitations: '/brand/invitations',
	sendOTP: '/send_otp',
	newSendOTP: '/auth/signinup/code',
	verifyOTP: '/verify_otp',
	newVerifyOTP: '/auth/signinup/code/consume',
	checkUserExists: '/check_user_exists',
	paginatedLoops: '/paginated_loops',
	paginatedLoopCollaborators: '/paginated_loop_collaborators',
	paginatedLoopSubscribers: '/paginated_loop_subscribers',
	paginatedLoopPosts: '/paginated_loop_posts',
	pinUnpinPostVideo: '/conversation/video/pin',
	postVideo: '/conversation/video',
	loopDetails: '/conversation/details',
	loop: '/conversation',
	loopCreated: 'conversation/create',
	loopVideoDetails: '/conversation_video',
	loopVideoState: '/conversation_video/statistic',
	postsStats: 'conversation_video/view_and_share_counts',
	updateLoop: '/update_conversation',
	updateLoopOrder: '/conversations_order',
	editPost: '/edit_post',
	getCommunitiesByUser: '/communities_by_user',
	getLoopsByUser: '/loops_by_user',
	getDashboardToken: '/get_dashboard_token',
	getAvatarData: '/ds/ds-backend/bcc/api/v1/avatar/data',
	deleteAvatar: '/ds/ds-backend/bcc/api/v1/avatar/delete-avatar',
	updateAvatarStatus: '/ds/ds-backend/bcc/api/v1/avatar/mark',
	createAvatar: '/ds/ds-backend/bcc/api/v1/avatar/create',
	uploadAvatarAssets: '/ds/ds-backend/bcc/api/v1/avatar/upload-url',
	deleteAvatarAssets: '/ds/ds-backend/bcc/api/v1/avatar/delete-assets',
	getAvatarDetails: '/ds/ds-backend/bcc/api/v1/avatar/details',
	updateAvatarDetails: '/ds/ds-backend/bcc/api/v1/avatar/details',
	getAvatarPersonaTraits: '/ds/ds-backend/bcc/api/v1/avatar/persona-traits',
	getComments: '/comment',
	getSocialImportStatus: '/ds/ds-backend/api/v3/ee/si/status',
	getOnboardingSIStatus: '/ds/ds-backend/api/v3/ee/si/onboarding-status',
	getSocialImportDetails: '/ds/ds-backend/api/v3/ee/si/social-details',
	socialImport: '/ds/ds-backend/api/v4/ee/si/import-cloud',
	addSocial: '/ds/ds-backend/api/v3/ee/si/add-social',
	updateSocial: '/ds/ds-backend/api/v3/ee/si/update-social',
	deleteSocial: '/ds/ds-backend/api/v3/ee/si/delete-social',
	// ENGAGE ENGINE | ONBOARD > BRAND COMMUNITY
	eeGetImportStatus: '/ds/ds-backend/api/v3/ee/si/status',
	walletRecharge: '/wallet-recharge',
	walletBalance: '/wallet-balance',
	walletTransactions: '/transactions',
	walletPaymentMethods: '/payment-methods',
	mentions: '/mentions',
	associateBrandPrefillDetail: 'associate_brand_prefill_detail',
	associateBrandDetails: '/associate_brand_details',
	brandContentUrlExport: '/brand_content_url_export',
	getCommunitySearch: '/ds/ds-backend/api/v4/ee/community-search',
	getLoopSearch: '/ds/ds-backend/api/v3/ee/loop-search',
	adConfig: 'ad-config',
	ssoAuthThirdParty: '/auth/third_party',
	s3Storage: 'config/s3-storage', // ! Deprecated
	mixpanel: 'config/mixpanel', // ! Deprecated
	bigQuery: 'config/bigquery',
	dataLogs: '/ds/ds-backend/api/v4/ee/datalogs',
	uploadsDataLogs: '/ds/ds-backend/api/v4/ee/uploads-datalogs',
	clipItDataLogs: '/ds/ds-backend/api/v4/ee/clipit-datalogs',
	getSIBrandsAndHandles: '/ds/ds-backend/api/v3/ee/si-bh-filter',
	getVideoDetails: '/ds/ds-backend/api/v4/ee/videos-detail',
	verifiedSender: '/sendgrid/verified_sender',
	verifySender: '/sendgrid/verify_sender',
	verifiedSenderResend: '/sendgrid/verified_sender/resend',

	// ENGAGE ENGINE > IMPORT VIDEOS > UPLOAD
	eeUUploadUrl: '/ds/ds-backend/api/v3/ee/u/upload-url',
	eeUUpload: '/ds/ds-backend/api/v4/ee/u/upload-cloud',
	eeUState: '/ds/ds-backend/api/v4/ee/u/state',
	eeUImport: '/ds/ds-backend/api/v4/ee/u/import-cloud',
	eeTaskCount: 'ds/ds-backend/api/v3/ee/task-count',
	eeStatus: 'ds/ds-backend/api/v4/ee/status',

	eeClipitUploadUrl: '/ds/ds-backend/api/v3/ee/clipit/upload-url',
	eeClipitUpload: '/ds/ds-backend/api/v3/ee/clipit/upload',
	eeClipitState: '/ds/ds-backend/api/v3/ee/clipit/state',
	eeClipitImport: '/ds/ds-backend/api/v4/ee/clipit/import',
	eeClipitReviewVideos: '/ds/ds-backend/api/v4/ee/review-videos-clipit',
	eeGeneratedVideos: '/ds/ds-backend/api/v4/ee/generated-videos',

	getAdCreative: '/ad-creative',
	getAdCreativePosts: '/ad-creative-posts',
	getAdCreativeDetail: '/ad-creative-detail',

	getAdmins: '/admin', // ! Deprecated
	addAdmin: '/add-admin', // ! Deprecated
	removeAdmin: '/remove-admin',

	getAdminInvitations: '/admin/invitations', // ! Deprecated
	adminAcceptInvitations: '/invitations/accept', // ! Deprecated

	brandUserInvitation: '/brand_users/invitations',
	acceptBrandUserInvitation: '/brand_users/invitations/accept',

	validateSocial: '/ds/ds-backend/api/v3/ee/si/validate-social',

	reportedContents: '/brand/reported_contents',
	reportedContentsAction: '/brand/reported_contents/action',
	reportedContentsHistory: '/brand/reported_contents/history',
	reportedContentsData: '/brand/reported_contents/data',

	getVideoCatTopic: '/ds/brand_content_classifier/video_ct',
	updateVideoCatTopic: '/ds/brand_content_classifier/update_video_ct',

	getQuests: '/quest',
	createQuest: '/quest',
	changeQuestStatus: '/quest/status',
	publishQuest: '/quest/publish',
	getQuest: '/quest',
	updateQuest: '/quest',

	fetchNotificationProviders: '/brand/fetch_notification_providers',
	upsertNotificationProviders: '/brand/upsert_notification_providers',

	moderationVideoDetails: '/conversation_video_details',
	moderationReportedComments: '/brand/reported_comments',
	reportedCounts: '/brand/reported_counts',
	brandEmailTemplate: '/brand/email_templates',
	emailTemplate: '/brand/email_template',

	sendCustomReactionEmail: '/send_custom_reaction_email',

	roles: '/roles',
	role: '/role',
	brandRoleUsers: '/brand/role/users',
	brandUsersExists: '/brand_users/exists',
	brandUsersInvite: '/brand_users/invite',
	brandUsersRole: '/brand_users/role',
	brandUsersList: '/brand/users',
	brandUserPermissions: '/brand_users/permissions',
	brandUsersResendInvite: '/brand_users/resend',
	brandOwnershipTransfer: '/ownership_transfer/initiate',
	brandOwnershipTransferResend: '/ownership_transfer/resend',
	brandOwnershipTransferCancel: '/ownership_transfer/cancel',
	brandOwnershipTransferDetails: '/ownership_transfer/details',
	brandOwnershipTransferAccept: '/ownership_transfer/accept',

	brandAssets: '/brand_details/brand_assets',
	brandType: '/brand_details/brand_type',
	brandDetailsPersona: '/brand_details/persona',
	whiteLabelSettings: '/brand_details/white_label_settings',
	brandSDKIntegration: 'brand_details/sdk_integration',
	dataSourceS3storage: '/brand_details/data_source/s3_storage',
	dataSourceMixPanel: '/brand_details/data_source/mix_panel',
	dataSourceBigQuery: '/brand_details/data_source/big_query',
	becomeCreator: '/brand_details/add_creator',

	/* ---------- GEN AI AGENTS ---------- */
	getSubAgents: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/sub_agents/list_sub_agents`,
	responseFeedback: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/response_feedback`,
	getBrandSessions: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/list_brand_sessions`,
	deleteSession: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/delete_session`,
	updateSessionTitle: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/update_session_title`,
	getChatHistory: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/get_chat_history`,
	createSession: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/create_session`,
	migrateGAISession: `${
		process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa' ? '' : '/ds/agents'
	}/migrate_session`,

	/* ---------- PLACEMENT ---------- */
	getPlacementList: '/placements',
	placement: '/placement',
	getConsumerJourney: '/consumer_journey',
	placementDownload: '/placements/download/csv',
	placementVariables: 'placement/variables',

	/* ---------- CURATE POST ---------- */
	curateVideoView: '/ds/ds-backend/api/v4/ee/video-view',
	curateGetCommunityInfo: '/ds/ds-backend/api/v4/ee/community-info',
	curateUpdateCommunityInfo: '/ds/ds-backend/api/v4/ee/community-update',
	curateGetGroupInfo: '/ds/ds-backend/api/v4/ee/loop-info',
	curateUpdateGroupInfo: '/ds/ds-backend/api/v4/ee/loop-update',
	curateFilterData: '/ds/ds-backend/api/v4/ee/brand-data', // get list filter data
	curateLinkOut: '/ds/ds-backend/api/v4/ee/linkouts',
	curateEditPost: '/ds/ds-backend/api/v4/ee/edit_post',
	curateLinkoutSuggestion: '/ds/ds-backend/api/v4/linkout/suggestion',

	/* ---------- MANAGE LINKS ---------- */
	linkoutsLists: '/linkouts/lists',
	linkoutsLinks: '/linkouts/links',
	linkoutsLink: '/linkouts/link',
	linkoutsList: '/linkouts/list',
	blockLinks: '/linkouts/block/links',
	unblockLinks: '/linkouts/unblock/links',
	unblockDomains: '/linkouts/unblock/domains',
	blockedDomainDownload: '/blocked_domain/download/csv',
	linksStats: '/goservices/data/metrics/linkouts/links',
	linkoutValidate: '/linkouts/validate/link',
	curateSocialHandle: '/ds/ds-backend/api/v4/ee/si/consumer-brand-socials',
	curateRetryTask: '/ds/ds-backend/api/v4/ee/retry-task',
	bulkSocial: '/ds/ds-backend/api/v4/ee/si/bulk-social',
	curateThumbnailUpdate: '/ds/ds-backend/api/v4/ee/thumbnail-update',
	curateSignedURL: '/ds/ds-backend/api/v4/ee/signed_url',

	/* ==================== MONETIZE > SUBSCRIPTION (GO SERVICES) ==================== */
	planSubscription: '/goservices/subscription/plan',
	validatePlanName: '/goservices/subscription/plan/validate_name',
	planAccessConfig: '/goservices/subscription/plan/access_config',
	planCommunities: '/goservices/subscription/plan/communities',
	planGroups: '/goservices/subscription/plan/groups',
	planAvailableAccess: 'goservices/subscription/available_access_types',
	planSubscribers: '/goservices/subscription/plan/subscribers',
	plans: '/goservices/subscription/plans',

	/* ---------- Manage Post ---------- */
	conversationVideoCSV: '/conversation_video/download/csv',
	conversationVideo: '/conversation/videos',

	/* ---------- CURATE POST ---------- */
	/* ---------- scheduler ---------- */
	scheduler: '/ds/ds-backend/api/v1/scheduler/schedule',
	postScheduler: '/ds/ds-backend/api/v4/ee/post-scheduler-cloud',

	/* ---------- GROUP & COMMUNITY LIST ---------- */
	brandCommunities: '/brand_communities',
	BrandCommunitiesDS: '/ds/ds-backend/api/v4/ee/community-loop-search',

	/* ---------- RSS FEES ---------- */
	checkRssUrl: '/ds/ds-backend/api/v1/scheduler/schedule/check-import-url',
	mapVideoFields: '/ds/ds-backend/api/v4/ee/u/map-video-fields',

	// getSubAgents: '/ds/agents/sub_agents/list_sub_agents',
	// responseFeedback: '/ds/agents/response_feedback',
	// getBrandSessions: '/ds/agents/list_brand_sessions',
	// deleteSession: '/ds/agents/delete_session',
	// updateSessionTitle: '/ds/agents/update_session_title',
	// getChatHistory: '/ds/agents/get_chat_history',
	// createSession: '/ds/agents/create_session',
	// migrateGAISession: '/ds/agents/migrate_gai_session',

	/* ----------Presets ---------- */
	monetizationPresets: '/monetization_presets',
	monetizationPresetsList: '/monetization_presets/list',
	monetizationPresetDuplicate: '/monetization_presets/:preset_id/duplicate',
	monetizationPresetValidateName: '/monetization_presets/validate_name',
	monetizationPresetHouseAdsCount: '/monetization_presets/house_ads/count',
	monetizationPresetCheckAttachments: '/monetization_presets/check_attachments',

	/* ---------- MONETIZE > SPONSORSHIP ---------- */
	brandCategoriesList: '/ds/brand_content_classifier/categories',
	brandTopicsList: '/ds/brand_content_classifier/topics',
	sponsoredVideos: '/ds/brand_content_classifier/sponsored_videos',
	sponsored: '/sponsored',
	sponsoredList: 'sponsored/list',
	sponsoredDuplicate: '/sponsored/:id/duplicate',
	sponsoredDetails: '/sponsored_details',
	sponsoredDownload: '/sponsored/download/csv',
	sponsoredPosts: '/sponsored_videos',
	sponsoredTitleValidate: '/sponsored/validate_title',
};

export default routes;

export const START_DELAY = 2000;
