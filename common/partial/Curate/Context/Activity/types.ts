import { ReviewVideosParaType } from '@common/partial/OnboardSteps/BuildCommunities/api';
import { Dispatch, SetStateAction } from 'react';

export type TStatItem = {
	label: string;
	count: number;
};

export type TVideoStatus = 'pending' | 'approved' | 'scheduled' | 'rejected';

export type TFilterConfig = {
	communityId: string | null;
	page: number | null;
	limit: number | null;
	// app_filter: 'social_import' | 'uploads' | 'clipit' | null;
	importSource: 'social_import' | 'uploads' | 'clipit' | null;
	appFilter: 'social_import' | 'daily_curation' | 'link_to_video' | 'all' | null;
	statusFilter: 'pending' | 'processing' | 'scheduled' | 'approved' | 'rejected';
	fromDate: Date | undefined;
	toDate: Date | undefined;
	keyword: string | null;
	task_id: string;
};

export type TCommunity = {
	id: string;
	name: string;
	handle: string;
	description: string | null;
	is_new: boolean;
	profile_image: string;
	destination_brand: {
		brand_id: number;
		logo: string;
		name: string;
		subdomain: string;
	};
};

type SocialLinks = {
	reddit?: string | null;
	discord?: string | null;
	linkedin?: string | null;
	instagram?: string | null;
	twitter?: string | null;
	custom_url?: string | null;
};

export type TVideo = {
	id: string;
	post_id: string;
	nickname: string;
	thumbnail: string;
	thumbnail_s: string;
	video: string;
	res: [number, number];
	duration: number;
	transcript?: string | null;
	created_at: string;
	source: string;
	title: string;
	status: 'pending' | 'approved' | 'failed' | 'rejected';
	error: string;
	restored: boolean;
	scheduled: boolean;
	source_brand: {
		brand_id: number;
		name: string;
		subdomain: string;
		logo: string;
	};
} & Partial<{
	description: string;
	linkouts: string;
	reviewer_email: string;
	reject_reason: string;
}>;

export type TGroupDetails = {
	id: string;
	name: string;
	description: string;
	slug?: string | null;
	ai_generated: boolean;
	no_of_videos: {
		approved: number;
		rejected: number;
		pending: number;
		processing: number;
		scheduled: number;
	};
	is_new: boolean;
	accessed_by: number;
	reviewer_email?: string | null;
	videos: {
		approved: TVideo[];
		rejected: TVideo[];
		pending: TVideo[];
		scheduled: TVideo[];
	};
};

type Brand = {
	brand_id: number;
	name: string;
	subdomain: string;
	logo: string;
};

export type TCommunityDetails = {
	id: string;
	name: string;
	handle: string;
	description: string;
	slug: string;
	is_new: boolean;
	type: number;
	social_links: SocialLinks;
	reviewer_email?: string | null;
	loops: TGroupDetails[];
	profile_image?: string;
	destination_brand: Brand;
} | null;

export type TGroupActionLoading = Record<string, { loading: boolean; status: string | null }>;

export type TSelectedVideos = { [groupId: string]: Set<string> };

export type TCurateContext = {
	stats: TStatItem[];
	setStats: Dispatch<SetStateAction<TStatItem[]>>;
	communities: TCommunity[];
	setCommunities: Dispatch<SetStateAction<TCommunity[]>>;
	filterConfig: TFilterConfig;
	setFilterConfig: Dispatch<SetStateAction<TFilterConfig>>;
	communityDetails: TCommunityDetails;
	setCommunityDetails: Dispatch<SetStateAction<TCommunityDetails>>;
	fetchingCommunityDetails: boolean;
	setFetchingCommunityDetails: Dispatch<SetStateAction<boolean>>;
	groupActionLoading: TGroupActionLoading;
	setGroupActionLoading: React.Dispatch<React.SetStateAction<TGroupActionLoading>>;
	selectedVideos: TSelectedVideos;
	setSelectedVideos: React.Dispatch<React.SetStateAction<TSelectedVideos>>;

	isRejectModal: boolean;
	setIsRejectModal: React.Dispatch<React.SetStateAction<boolean>>;

	selectedReasons: Set<string>;
	setSelectedReasons: Dispatch<SetStateAction<Set<string>>>;

	navigateCommunity: (direction: 'next' | 'previous') => string | null;
	appendVideosToGroup: (
		targetGroupId: string,
		videoStatus: TVideoStatus,
		newVideos: TVideo[],
	) => void;
	deletePendingVideosFromGroup: (targetGroupId: string, videoIdsToDelete: string[]) => void;
	handleSchedulePost: (targetGroupId: string, videoIds: string[]) => void;
	handleCancelSchedulePost: (targetGroupId: string, videoIds: string[]) => void;
	handleVideoReview: (
		reviewData: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
		trackEventData?: { status: string },
		callback?: ({ success }: { success: boolean }) => void,
	) => Promise<void>;
	updateGroupInfo: (
		updatedData: Partial<{ name: string; description: string }> & { id: string },
	) => void;
	toggleVideoSelection: (groupId: string, postId: string) => void;
	clearGroupSelection: (groupId: string) => void;
	selectAllInGroup: (groupId: string, videos: TVideo[]) => void;
	deselectAllInGroup: (groupId: string) => void;
	getGroupSelection: (groupId: string) => Set<string>;
	isMaxSelectionReached: (groupId: string) => boolean;
	updateCommunityIfNeeded: (videoIds: string[]) => Promise<void>;
	resetStore: () => void;

	updateStats: () => Promise<void>;
	updateCommunitiesList: (
		payload: Partial<TFilterConfig> & Pick<TFilterConfig, 'statusFilter'>,
	) => Promise<TCommunity[]>;
	updateCommunityDetails: (payload: TFilterConfig) => Promise<void>;

	// Maintain status for fetching community details
	// isFetchingDetails: boolean;
	// setIsFetchingDetails: Dispatch<SetStateAction<boolean>>;
};
