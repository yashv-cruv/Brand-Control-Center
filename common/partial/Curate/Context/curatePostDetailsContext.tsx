import { useRouter } from 'next/router';
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { TLink, TLinkout } from '@common/type/linkout.types';

export type CurateVideoPayload = {
	video_uuid: string | null;
	next_page: boolean | null;
	prev_page: boolean | null;
	status_filter: 'pending' | 'approved' | 'rejected' | 'scheduled' | null;
	view_type?: string | null;
};

type PostData = {
	id: string;
	post_id: string;
	nickname: string;
	res: [number, number];
	transcript: string;
	created_at: string;
	source: string;
	title: string;
	status: 'pending' | 'approved' | 'rejected' | 'failed';
	description: string;
	description_text: string;
	description_data: string;
	duration: number;
	category: string;
	category_id: string;
	topic: string;
	topic_id: string;
	linkouts: TLinkout[];
	viral_score: number | null;
	reviewer_email: string | null;
	scheduled: boolean;
	reject_reason: string | null;
	error: string | null;
	no_of_views: number;
	no_of_sparks: number;
	no_of_comments: number;
	no_of_shares: number;
	no_of_linkouts: number;
	no_of_reposts: number;
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
	share_url: string;
	has_next: boolean;
	has_prev: boolean;
	community: {
		id: string;
		name: string;
		handle: string;
		description: string;
		slug: string;
		is_new: boolean;
		profile_image: string;
		banner_image: string;
		action_id: string | null;
		access_type_id: string | null;
		reviewer_email: string | null;
		social_links: {
			reddit: string | null;
			discord: string | null;
			linkedin: string | null;
			instagram: string | null;
			twitter: string | null;
			custom_url: string | null;
		};
		destination_brand: {
			brand_id: number;
			name: string;
			subdomain: string;
			logo: string;
		};
	};
	loop: {
		id: string;
		name: string;
		description: string;
		slug: string;
		is_new: boolean;
		action_id: string | null;
		access_type_id: string | null;
		reviewer_email: string | null;
	};
	thumbnail: string;
	thumbnail_s: string;
	video: string;
	destination_brand: {
		brand_id: number;
		name: string;
		subdomain: string;
		logo: string;
		nickname: string;
	};
	source_brand: {
		brand_id: number;
		name: string;
		subdomain: string;
		logo: string;
		nickname: string;
	};
	posting: {
		posting_type: string;
		frequency: {
			frequency_type: string;
			date_time: string;
			interval_hours: any;
			time_to_run: any;
			time_zone: string;
			day_of_week: any;
			day_of_month: any;
		};
	};
	scheduler_name: string;
	monetization: 'sponsored' | 'house_ad' | 'organic';
};

interface ShowCtaButton {
	isShow: boolean;
	ctaLink: string;
	ctaText: string;
}

interface CuratePostContextState {
	postPaginationConfig: CurateVideoPayload;
	postDetails: PostData | null;
	showCtaButton: ShowCtaButton;
	pendingThumbnailPath: string | null;
}

interface CuratePostContextActions {
	setPostPaginationConfig: (postPaginationConfig: CurateVideoPayload) => void;
	setPostDetails: (postDetails: PostData | null) => void;
	clearPostDetails: () => void;
	setShowCtaButton: (showCtaButton: ShowCtaButton) => void;
	addOrUpdateLinkout: (arg: TLink) => void;
	removeLinkout: (position: number) => void;
	reorderLinks: (links: TLink[]) => void;
	isResetEnable: boolean;
	setIsResetEnable: (enable: boolean) => void;
	goToNextPost: () => void;
	setPendingThumbnailPath: (path: string | null) => void;
}

interface CuratePostContextType extends CuratePostContextState, CuratePostContextActions {}

const CuratePostContext = createContext<CuratePostContextType | undefined>(undefined);

export const CuratePostProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const router = useRouter();

	// eslint-disable-next-line @typescript-eslint/naming-convention
	const { id, status, from_view } = router.query;
	const [postPaginationConfig, setPostPaginationConfig] = useState<CurateVideoPayload>({
		video_uuid: null,
		next_page: false,
		prev_page: false,
		status_filter: 'pending',
		view_type: null,
	});
	const [postDetails, setPostDetails] = useState<PostData | null>(null);
	const [showCtaButton, setShowCtaButton] = useState<ShowCtaButton>({
		isShow: false,
		ctaLink: '',
		ctaText: '',
	});
	const [isResetEnable, setIsResetEnableState] = useState(false);
	const [pendingThumbnailPath, setPendingThumbnailPath] = useState<string | null>(null);

	const setIsResetEnable = useCallback((enable: boolean) => {
		setIsResetEnableState((prev) => (enable !== prev ? enable : prev));
	}, []);

	useEffect(() => {
		if (id && typeof id === 'string') {
			setPostPaginationConfig((prev) => ({
				...prev,
				video_uuid: id,
				status_filter: (status as 'pending' | 'approved' | 'rejected' | null) || 'pending',
				view_type: typeof from_view === 'string' ? from_view : null,
			}));
		}
	}, [id, status, from_view]);

	const clearPostDetails = useCallback(() => {
		setPostDetails(null);
	}, []);

	const addOrUpdateLinkout = useCallback(
		// eslint-disable-next-line @typescript-eslint/no-shadow
		({ id, image, link, position, title, metadata }: TLink) => {
			// @ts-ignore
			setPostDetails((prev) => {
				if (!prev) return prev;

				const linkouts = [...(prev.linkouts ?? [])];
				const firstLinkout = linkouts[0] ?? { links: [] };
				const currentLinks = [...(firstLinkout.links ?? [])];

				// --- Update Existing Link ---
				const updateLinkInList = (links: TLink[]) =>
					links.map((linkItem) =>
						linkItem.position === position
							? {
									...linkItem,
									link,
									position,
									...(title && { title }),
									...(image !== undefined && { image }),
									...(metadata && { metadata }),
								}
							: linkItem,
					);

				// --- Add New Link ---
				const addLinkToList = (links: TLink[]) => {
					const nextPosition =
						links.length > 0 ? links[links.length - 1].position + 1 : 1;

					return [
						...links,
						{
							// NOTE: id field is commented out as backend API doesn't require it
							// The 'position' field is used for identification instead
							// Uncomment if needed for future drag-and-drop functionality with React keys
							// id: crypto.randomUUID(),
							link,
							position: nextPosition,
							...(image && { image }),
							...(title && { title }),
							...(metadata && { metadata }),
						},
					];
				};

				const updatedLinks = id
					? updateLinkInList(currentLinks)
					: addLinkToList(currentLinks);

				const updatedLinkoutSection = {
					...firstLinkout,
					links: updatedLinks,
				};

				return {
					...prev,
					linkouts: [updatedLinkoutSection],
				};
			});
		},
		[setPostDetails],
	);

	const removeLinkout = useCallback(
		(positionToRemove: number) => {
			setPostDetails((prev) => {
				if (!prev) return prev;

				const linkoutSections = prev.linkouts ?? [];
				const firstSection = linkoutSections[0] ?? { links: [] };
				const currentLinks = firstSection.links ?? [];

				// Remove the link and reindex positions
				const updatedLinks = currentLinks
					.filter((link) => link.position !== positionToRemove)
					.map((link, index) => ({
						...link,
						position: index + 1,
					}));

				const updatedLinkoutSection = {
					...firstSection,
					links: updatedLinks,
				};

				return {
					...prev,
					linkouts: [updatedLinkoutSection],
				};
			});
		},
		[setPostDetails],
	);

	const reorderLinks = useCallback(
		(links: TLink[]) => {
			// @ts-ignore
			setPostDetails((prev) => {
				if (!prev) return prev;

				// eslint-disable-next-line @typescript-eslint/no-shadow
				const reorderedLinkouts = links.map(({ id, ...data }) => ({
					...data,
				}));

				const firstSection = prev.linkouts?.[0] ?? { links: [] };

				return {
					...prev,
					linkouts: [
						{
							...firstSection,
							links: reorderedLinkouts,
						},
					],
				};
			});
		},
		[setPostDetails],
	);

	const goToNextPost = useCallback(() => {
		setPostPaginationConfig((prev) => ({
			...prev,
			next_page: true,
			prev_page: false,
		}));
	}, []);

	const value = React.useMemo(
		() => ({
			postPaginationConfig,
			postDetails,
			showCtaButton,
			pendingThumbnailPath,
			setPostDetails,
			clearPostDetails,
			setPostPaginationConfig,
			setShowCtaButton,
			addOrUpdateLinkout,
			removeLinkout,
			reorderLinks,
			isResetEnable,
			setIsResetEnable,
			goToNextPost,
			setPendingThumbnailPath,
		}),
		[
			postPaginationConfig,
			postDetails,
			showCtaButton,
			pendingThumbnailPath,
			clearPostDetails,
			addOrUpdateLinkout,
			removeLinkout,
			reorderLinks,
			isResetEnable,
			setIsResetEnable,
			goToNextPost,
		],
	);

	return <CuratePostContext.Provider value={value}>{children}</CuratePostContext.Provider>;
};

export const useCuratePostStore = () => {
	const context = useContext(CuratePostContext);
	if (context === undefined) {
		throw new Error('useCuratePost must be used within a CuratePostProvider');
	}
	return context;
};
