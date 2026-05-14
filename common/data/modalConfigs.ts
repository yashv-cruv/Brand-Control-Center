export const modalConfigs = {
	limitSelectPost: {
		id: 'delete-loop-modal',
		title: 'Selection limit reached',
		message:
			'You can select up to 10 posts for your ad creative. To add more, please deselect an existing post.',
		buttons: [{ name: 'Ok', action: 'close', color: 'primary' }],
	},
	confirmRedirect: {
		id: 'redirect-confirmation-modal',
		title: 'Confirm Redirection?',
		message: 'Are you sure you want to proceed? Unsaved changes will be lost.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary' },
			{ name: 'Proceed', action: 'proceed', color: 'primary' },
		],
	},
	deleteEmbed: {
		id: 'delete-embed-modal',
		title: 'Are you sure you want to delete this Embed?',
		message:
			'All the instances of this embed will stop working and may display errors. This action cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	deletePlacement: {
		id: 'delete-placement-modal',
		title: 'Are you sure you want to delete this Placement?',
		message:
			'All the instances of this placement will stop working and may display errors. This action cannot be undone.',
		buttons: [
			{ name: 'Keep', action: 'close', color: 'primary', isLink: true },
			{ name: 'Yes, delete', action: 'proceed', color: 'danger', isLight: true },
		],
	},
	saveAndUpdateEmbed: {
		id: 'save-and-update-embed-modal',
		title: 'Save and update changes?',
		message:
			'Your changes will be saved and applied to all the live instances of this embed. Do you want to continue?',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm', action: 'proceed', color: 'primary' },
		],
	},
	deleteComment: {
		id: 'delete-comment-modal',
		title: 'Are you sure you want to delete this comment?',
		message: 'You won’t be able to get this comment back.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	deleteCommunity: {
		id: 'delete-community-modal',
		title: 'Are you sure you want to delete',
		message:
			'This action will permanently remove all groups, posts, and members in the community, and cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	deleteGroup: {
		id: 'delete-group-modal',
		title: 'Are you sure you want to delete',
		message:
			'This action will permanently remove all posts and members in the group, and cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	groupPrivacySwitch: {
		id: 'group-privacy-modal',
		title: 'Are you sure you want to continue?',
		message: 'Changing to Group Members Only will remove all videos from any existing embeds.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Continue', action: 'proceed', color: 'primary' },
		],
	},
	discardCommunitySelected: {
		id: 'discard-community-selected-modal',
		title: 'Discard changes?',
		message:
			'Are you sure you want to discard all changes? Selected members and selected communities will not be added.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Discard', action: 'proceed', color: 'primary' },
		],
	},
	removeCreator: {
		id: 'remove-creator-modal',
		title: 'Remove as Creators?',
		message: 'This will still be a member in the Brand.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Remove', action: 'proceed', color: 'primary' },
		],
	},
	removeGroupMember: {
		id: 'remove-group-member-modal',
		title: 'Remove as Member?',
		message: 'They will continue to receive updates if notifications are turned on.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Remove', action: 'proceed', color: 'primary' },
		],
	},
	pinPostLimit: {
		id: 'pin-post-limit-modal',
		title: 'Pin limit reached',
		message:
			'You can only pin up to 2 posts to your Group. Pinning this post will replace your oldest pinned post.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Pin', action: 'proceed', color: 'primary' },
		],
	},
	deletePostLink: {
		id: 'delete-post-link-modal',
		title: 'Delete link?',
		message: 'Are you sure you want to delete this link? This step cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm and Delete', action: 'proceed', color: 'primary' },
		],
	},
	resetPostDetails: {
		id: 'reset-post-details-modal',
		title: 'Reset Changes',
		message: 'Are you sure you want to reset all changes made? This step cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm and Reset', action: 'proceed', color: 'primary' },
		],
	},
	deleteUserRequest: {
		id: 'delete-user-request-modal',
		title: 'Are you sure you want to delete this request?',
		message:
			'Once you delete this request, it will be permanently removed and cannot be restored.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	deleteLinkOut: {
		id: 'delete-link-out-modal',
		title: 'Delete link?',
		message: 'Are you sure you want to delete this link? This step cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm and Delete', action: 'proceed', color: 'primary' },
		],
	},
	deleteSocialHandle: {
		id: 'delete-social-handle-modal',
		title: 'Are you sure you want to delete this social media handle?',
		message:
			'This will stop us from fetching content from this account and may affect Social Import. This action cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	disconnectBigQueryAccount: {
		id: 'disconnect-bigQuery-account-modal',
		title: 'Are you sure you want to disconnect from your BigQuery account?',
		message:
			'Disconnecting will remove access to your BigQuery account, which may impact data analysis and queries. This action cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Disconnect', action: 'proceed', color: 'primary' },
		],
	},
	switchDeviceTypePlayerControl: {
		id: 'switch-device-type-player-control-modal',
		title: 'Switch Device Type?',
		message: 'Unsaved changes will be lost. Are you sure you want to continue?',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Continue', action: 'proceed', color: 'primary' },
		],
	},
	deletePlacementStyle: {
		id: 'delete-placement-style-modal',
		title: 'Delete Style?',
		message: 'Are you sure you want to delete style “<Style_Name>” All progress will be lost.',
		buttons: [
			{ name: 'Keep', action: 'close', color: 'primary', isLink: true },
			{ name: 'Yes, delete', action: 'proceed', color: 'danger', isLight: true },
		],
	},
	deleteStyle: {
		id: 'delete-style-modal',
		title: 'Discard Changes?',
		message: 'Are you sure you want to proceed? Unsaved changes will be lost.',
		buttons: [
			{ name: 'Keep', action: 'close', color: 'primary', isLink: true },
			{ name: 'Discard', action: 'proceed', color: 'danger', isLight: true },
		],
	},
	deletePlacementSection: {
		id: 'delete-placement-section-modal',
		title: 'Delete Section?',
		message: 'Are you sure you want to delete the section All progress will be lost.',
		buttons: [
			{ name: 'Keep', action: 'close', color: 'primary', isLink: true },
			{ name: 'Yes, delete', action: 'proceed', color: 'danger', isLight: true },
		],
	},
	deactivatePlan: {
		id: 'deactivate-plan-modal',
		title: 'Deactivate Plan?',
		// message: 'Are you sure you want to delete the section All progress will be lost.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Deactivate', action: 'proceed', color: 'primary' },
		],
	},
	changeEnvironment: {
		id: 'change-environment-modal',
		title: 'Change Environment?',
		message:
			'Your current configurations will be discarded. Are you sure you want to go ahead with this?',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Continue', action: 'proceed', color: 'primary' },
		],
	},
	deleteUrlLink: {
		id: 'delete-URL-Link',
		title: 'Delete the selected link(s) from the list',
		message:
			'The selected link(s) will be permanently removed from the list. They will no longer be available for new posts, but any existing posts using them will remain unchanged.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	blockSingleURL: {
		id: 'block-Single-URL',
		title: 'Are you sure you want to block the selected link(s)?',
		message:
			'The selected link(s) will be blocked and removed from assigned communities and groups. They won’t be available for new linkouts, but existing posts using them will stay as is. <br/> <br/> You can manage blocked link(s) in the Global Block List.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Block', action: 'proceed', color: 'primary' },
		],
	},
	blockBulkURL: {
		id: 'block-bulk-URL',
		title: 'Are you sure you want to block the selected link(s)?',
		message:
			'Are you sure you want to block the selected link(s)? Link(s) removed from any existing posts, and you will no longer be able to add them for linkouts in future posts or videos.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Block', action: 'proceed', color: 'primary' },
		],
	},
	unBlockSingleURL: {
		id: 'unblock-Single-URL',
		title: 'Are you sure you want to unblock the selected link(s)?',
		message:
			'They will be removed from the Global Block List, restored to your list, and will appear again in linkout suggestions.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Unblock', action: 'proceed', color: 'primary' },
		],
	},
	unBlockDomain: {
		id: 'unblock-domain',
		title: 'Are you sure you want to unblock this domain?',
		message:
			'They will be removed from the Global Block List, restored to your list, and links from this domain will appear again in linkout suggestions.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Unblock Domain', action: 'proceed', color: 'primary' },
		],
	},
	unBlockBulkDomain: {
		id: 'unblock-bulk-domain',
		title: 'Are you sure you want to unblock the selected domain(s)?',
		message:
			'They will be removed from the Global Block List, restored to your list, and links from these domains will appear again in linkout suggestions.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Unblock Domains', action: 'proceed', color: 'primary' },
		],
	},
	deleteLinksList: {
		id: 'delete-links-list',
		title: 'Confirm Delete',
		message:
			'All link(s) inside this list will be permanently deleted. They will be removed from assigned communities and groups, removed from any existing posts, and will no longer be available for future linkouts. \n This action cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete List', action: 'proceed', color: 'primary' },
		],
	},
	deletePosts: {
		id: 'delete-post-list',
		title: 'Delete selected post(s)',
		message:
			'Are you sure you want to delete the selected post(s)? This action can’t be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'primary' },
		],
	},
	deleteScheduler: {
		id: 'delete-scheduler',
		title: 'Delete scheduler?',
		message:
			"This will stop all future content fetching linked to this scheduler. This action can't be undone.",
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete Scheduler', action: 'proceed', color: 'primary' },
		],
	},
	schedulerHandlesInUse: {
		id: 'scheduler-handles-in-use',
		title: 'Handle(s) already in use',
		message:
			"Selected handle(s) are already included in another content fetch scheduler and can't be added again.",
		buttons: [{ name: 'Dismiss', action: 'close', color: 'primary' }],
	},
	postNow: {
		id: 'post-now',
		title: 'Post now?',
		message:
			'Once you proceed, the post will be removed from the schedule and published right away.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Post Now', action: 'proceed', color: 'primary' },
		],
	},
	cancelScheduledPost: {
		id: 'cancel-scheduled-post',
		title: 'Cancel scheduled post?',
		message:
			'This will remove the scheduled time. Your post will move to “Awaiting to post,” where you can publish it manually anytime.',
		buttons: [
			{ name: 'Keep Scheduled', action: 'close', color: 'primary', isLink: true },
			{ name: 'Cancel Scheduled Post(s)', action: 'proceed', color: 'primary' },
		],
	},
	clearScheduler: {
		id: 'clear-scheduler',
		title: 'Clear scheduler settings?',
		message:
			'This brand currently has the only social media selected for scheduling. If you continue, all date and time settings in this section will be cleared.',
		buttons: [
			{ name: 'Clear settings', action: 'proceed', color: 'primary', isLink: true },
			{ name: 'Cancel', action: 'close', color: 'primary' },
		],
	},
	postingChanges: {
		id: 'posting-changes',
		title: 'Apply posting changes?',
		message:
			'These changes will apply only to future imports. Content that has already been imported will follow the previous posting settings.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Apply changes', action: 'proceed', color: 'primary' },
		],
	},
	importAndSchedule: {
		id: 'import-and-schedule',
		title: 'Import and schedule?',
		message: 'Do you want to import and add the URL to schedular?',
		buttons: [
			{ name: 'Direct Import', action: 'apiCall', color: 'primary', isLink: true },
			{
				name: 'Import and Schedule',
				action: 'proceed',
				color: 'primary',
				icon: 'CustomImport	',
			},
		],
	},
	JSONFormat: {
		id: 'JSON-Format',
		title: 'Field Reference',
		message:
			'Your JSON endpoint must return an object with a videos array. Each video object should contain these fields:',
		buttons: [],
	},
	mapFields: {
		id: 'map-fields',
		title: 'Map fields',
		message: 'FIELD REFERENCE',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Save', action: 'proceed', color: 'primary' },
		],
	},
	deletePreset: {
		id: 'delete-preset-modal',
		title: 'Delete Preset?',
		message: 'This preset will be permanently deleted and cannot be recovered.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'danger', isLight: true },
		],
	},
	discardPresetChanges: {
		id: 'discard-preset-changes-modal',
		title: 'Confirm Redirection?',
		message: 'Are you sure you want to proceed? Unsaved changes will be lost.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Proceed', action: 'proceed', color: 'primary' },
		],
	},
	confirmApplyConflict: {
		id: 'confirm-apply-conflict-modal',
		title: 'Placements/Embeds Already Assigned',
		message:
			'Some of the selected placements or embeds are already assigned to another preset. A placement or embed can only belong to one preset at a time.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm & Apply', action: 'proceed', color: 'primary' },
		],
	},
	changePresetEnvironment: {
		id: 'change-preset-environment-modal',
		title: 'Switch Environment Type?',
		message: 'Unsaved changes will be lost. Are you sure you want to continue?',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Continue', action: 'proceed', color: 'primary' },
		],
	},

	deleteSponsorshipDraft: {
		id: 'delete-sponsorship-draft-modal',
		title: 'Delete Draft?',
		message: 'Once a draft is deleted. it cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'danger' },
		],
	},
	pauseSponsorship: {
		id: 'pause-sponsorship-modal',
		title: 'Pause Sponsorship?',
		message:
			'Pausing a sponsorship campaign immediately stops ad delivery and spending, preventing further expenses. You can resume the sponsorship anytime you want.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Pause Sponsorship', action: 'proceed', color: 'danger' },
		],
	},
	resumeSponsorship: {
		id: 'resume-sponsorship-modal',
		title: 'Resume Sponsorship?',
		message:
			'Your sponsorship budget has exhausted and/or sponsorship period has expired. Increase your budget and/or extend the sponsorship period.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Resume Sponsorship', action: 'proceed', color: 'primary' },
		],
	},
	deleteSponsorship: {
		id: 'delete-sponsorship-modal',
		title: 'Delete Sponsorship?',
		message: 'Once a sponsorship is deleted, it cannot be undone.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Delete', action: 'proceed', color: 'danger' },
		],
	},
	saveSponsorshipDraft: {
		id: 'save-sponsorship-draft',
		title: 'Save as a draft?',
		message:
			'Would you like to save this proposal as a draft? Your changes will be saved under sponsorships.',
		buttons: [
			{ name: 'Discard', action: 'apiCall', color: 'danger', isLink: true },
			{ name: 'Save as a draft', action: 'proceed', color: 'primary' },
		],
	},
	houseAd: {
		id: 'house-ad-modal',
		title: 'Monetize this Post as a House Ad?',
		message:
			'This post will be a fallback in the waterfall for all ad placement configurations. Infra cost of House Ad will be excluded of media CPM, and will be billed as per min watch time cost based on your MSA.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Confirm', action: 'proceed', color: 'primary' },
		],
	},
	houseAdsOne: {
		id: 'empty-housead-modal',
		title: 'Enable House Ads First',
		message:
			'In-feed ads require at least one House Ads which can be used to fill ad slots when needed. You can mark a post as House Ads from the post details page.',
		buttons: [{ name: 'Cancel', action: 'close', color: 'primary' }],
	},
	houseAdsZero: {
		id: 'empty-housead-modal',
		title: 'Enable House Ads First',
		message:
			'In-feed ads require at least one House Ads which can be used to fill ad slots when needed. You can mark a post as House Ads from the post details page.',
		buttons: [{ name: 'Save', action: 'proceed', color: 'primary' }],
	},
	removeHouseAd: {
		id: 'remove-house-ad-modal',
		title: 'Remove House Ad Monetization?',
		message:
			'This will disable its use in in-stream ads. You can choose to add sponsorship to this post instead.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Remove', action: 'proceed', color: 'danger' },
		],
	},
	saveSponsorshipChanges: {
		id: 'save-sponsorship-changes',
		title: 'Save Changes?',
		message: 'Would you like to save this changes to the draft?',
		buttons: [
			{ name: 'Discard', action: 'apiCall', color: 'danger', isLink: true },
			{ name: 'Save', action: 'proceed', color: 'primary' },
		],
	},
	completeSponsorshipBeforeLive: {
		id: 'complete-sponsorship-before-live',
		title: 'Complete sponsorship details before scheduling to go live',
		message:
			'You have required fields remaining to add sponsorship. Add details to complete the steps to schedule the sponsorship to go live.',
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Complete Draft', action: 'proceed', color: 'primary' },
		],
	},
	aggeressiveOpenSettings: {
		id: 'aggeressive-open-settings',
		title: 'Open settings?',
		message:
			"You'll be redirected to Settings > Ad Placement Configuration and your proposal will be saved as a draft.",
		buttons: [
			{ name: 'Cancel', action: 'close', color: 'primary', isLink: true },
			{ name: 'Save & Open', action: 'proceed', color: 'primary' },
		],
	},
};
