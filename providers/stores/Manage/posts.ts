import { create } from 'zustand';
import type { TLink, TLinkout } from '@common/type/linkout.types';

type TBrand = {
	brand_id: number;
	brand_slug: string;
};

export type TOwner = {
	member_id: string;
	name: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	profile_image_m: string;
	profile_image_l: string;
	is_brand_system_user: boolean;
	brand: TBrand;
};

type TCommunity = {
	community_id: string;
	name: string;
	color_code: string;
	text_color_code: string;
	dp: string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	handle: string;
	type: number;
	slug: string;
};

type TGroup = {
	group_id: string;
	group_name: string;
	access_setting: TAccessSetting[];
};

type TAccessSetting = {
	action_id: number;
	access_type_id: number;
};

type TLoop = {
	chat_id: string;
	name: string;
	description: string;
	access_setting: TAccessSetting[];
	slug: string;
} & {
	actions: TAccessSetting[];
};

type TMetadata = {
	size: string;
	duration: string;
	media_type: string;
	resolution: string;
	record_type: string;
	aspect_ratio: string;
	video_source: string;
	contains_external_videos: string;
	brand: TBrand;
};

type TShowCtaButton = {
	isShow: boolean;
	ctaText: string;
	ctaLink: string;
};

export type TPost = {
	owner: TOwner;
	created_at: string;
	brand_id: number;
	description_data: string;
	description_text: string;
	media_url: string;
	media_url_m3u8: string;
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
	share_url: string;
	no_of_views: number;
	no_of_sparks: number;
	no_of_comments: number;
	no_of_shares: number;
	no_of_linkouts: number;
	no_of_reposts: number;
	community: TCommunity;
	linkouts: TLinkout[];
	group: TGroup;
	post_id: string;
	slug: string;
	loop: TLoop;
	category: string;
	category_id: string;
	topic: string;
	topic_id: string;
	monetization: 'sponsored' | 'house_ad' | 'organic';
} & {
	meta_data: TMetadata;
	brand: {
		brand_seq_id: number;
		logo: string;
		master_user_uuid: string;
		name: string;
		nickname: string;
		_id: string;
		subdomain: string;
	};
};

type StatesType = {
	posts: TPost[];
	noOfPosts: number;
	isFetching: boolean;
	post: TPost | null;
	defaultPostDetails: TPost | null;
	isCtaCardView: boolean;
	showCtaButton: TShowCtaButton;
	isResetEnable: boolean;
	selectedPostIds: string[];
};

type ActionType = {
	setPosts: (posts: TPost[]) => void;
	setNoOfPosts: (no: number) => void;
	setIsFetching: (isFetching: boolean) => void;
	setPost: (post: TPost | null) => void;
	deletePost: (id: string) => void;
	setDefaultPostDetails: (post: TPost | null) => void;
	reorderLinks: (link: TLink[] | []) => void;
	addOrUpdateLinkout: (arg: TLink) => void;
	removeLinkout: (position: number) => void;
	resetLinkoutDetails: () => void;
	setIsCtaCardView: (arg: boolean) => void;
	setShowCtaButton: (arg: TShowCtaButton) => void;
	updatePostVideoCover: (arg: string) => void;
	setIsResetEnable: (enable: boolean) => void;

	setSelectedPostIds: (ids: string[]) => void;
	toggleSelectedPostId: (id: string) => void;
	clearSelectedPostIds: () => void;
};

const initialStates: StatesType = {
	posts: [],
	noOfPosts: 0,
	isFetching: true,
	post: null,
	defaultPostDetails: null,
	isCtaCardView: false,
	showCtaButton: { isShow: false, ctaLink: '', ctaText: '' },
	isResetEnable: false,
	selectedPostIds: [],
};

// create store
export const useManagePostsStore = create<StatesType & ActionType>((set) => {
	return {
		...initialStates,
		setPosts(posts) {
			set({ posts });
		},
		setNoOfPosts(no) {
			set({ noOfPosts: no });
		},
		setIsFetching(isFetching) {
			set({ isFetching });
		},
		setPost(post) {
			set({ post, isCtaCardView: post?.linkouts?.[0]?.cta_link !== '' });
		},
		deletePost(id) {
			if (!id) return;
			set((state) => ({
				...state,
				posts: state.posts.filter((post) => post.post_id !== id),
				noOfPosts: state.noOfPosts - 1,
			}));
		},
		setDefaultPostDetails(post) {
			set({ defaultPostDetails: post });
		},
		reorderLinks(links) {
			const reorderedLinkouts = links.map(({ id, ...data }) => ({
				...data,
			}));
			set((state) => ({
				...state,
				post: {
					...state.post,
					linkouts: [{ ...state.post?.linkouts[0], links: reorderedLinkouts }],
				} as TPost,
			}));
		},
		addOrUpdateLinkout({ id, image, link, position, title, metadata }) {
			const updateLinkInList = (links: TLink[]) => {
				return links.map((linkItem) =>
					linkItem.position === position
						? {
								link,
								position,
								...(title && { title }),
								...(image !== undefined && { image }),
								...(metadata && { metadata }),
							}
						: linkItem,
				);
			};

			const addLinkToList = (links: TLink[]) => {
				const nextPosition = links.length > 0 ? links[links.length - 1].position + 1 : 1;
				const newLink = {
					link,
					position: nextPosition,
					...(image && { image }),
					...(title && { title }),
					...(metadata && { metadata }),
				};
				return [...links, newLink];
			};

			set((state) => {
				const { post } = state;
				const linkoutSections = post?.linkouts ?? [];
				const currentLinks = linkoutSections[0]?.links ?? [];

				return {
					...state,
					post: {
						...post,
						linkouts: [
							{
								...linkoutSections[0],
								links: id
									? updateLinkInList(currentLinks)
									: addLinkToList(currentLinks),
							},
						],
					} as TPost,
					isResetEnable: true,
				};
			});
		},
		removeLinkout(positionToRemove: number) {
			set((state) => {
				const { post } = state;
				const linkoutSections = post?.linkouts ?? [];
				const currentLinks = linkoutSections[0]?.links ?? [];
				const updatedLinks = currentLinks
					.filter((link) => link.position !== positionToRemove)
					.map((link, index) => ({ ...link, position: index + 1 }));

				return {
					...state,
					post: {
						...post,
						linkouts: [{ ...linkoutSections[0], links: updatedLinks }],
					} as TPost,
					isResetEnable: true,
				};
			});
		},
		resetLinkoutDetails() {
			set((state) => {
				return {
					...state,
					post: state.defaultPostDetails,
					isCtaCardView: !!state.defaultPostDetails?.linkouts[0]?.cta_link,
					showCtaButton: {
						isShow: !!state?.defaultPostDetails?.linkouts[0]?.cta_link,
						ctaLink: state?.defaultPostDetails?.linkouts[0]?.cta_link ?? '',
						ctaText: state?.defaultPostDetails?.linkouts[0]?.cta_text ?? '',
					},
				};
			});
		},
		setIsCtaCardView(arg) {
			set((state) => ({
				...state,
				isCtaCardView: arg,
			}));
		},
		setShowCtaButton({ isShow, ctaLink, ctaText }) {
			set((state) => {
				const linkoutSections = state.post?.linkouts ?? [];
				return {
					post: {
						...state.post,
						linkouts: [
							{
								...linkoutSections[0],
								cta_link: '',
								cta_text: '',
							},
						],
					} as TPost,
					showCtaButton: { isShow, ctaLink, ctaText },
					isResetEnable: true,
				};
			});
		},
		updatePostVideoCover(mediaPath) {
			const mediaUrl = `${process.env.NEXT_PUBLIC_MEDIA_URL}/${mediaPath}`;
			set((state) => {
				const { post } = state;
				return {
					post: {
						...post,
						thumbnail_url: mediaUrl,
					} as TPost,
					isResetEnable: true,
				};
			});
		},
		setIsResetEnable: (enable) =>
			set((state) => {
				return {
					isResetEnable: enable !== state.isResetEnable ? enable : state.isResetEnable,
				};
			}),
		setSelectedPostIds(ids) {
			set({ selectedPostIds: ids });
		},

		toggleSelectedPostId(id) {
			set((state) => ({
				selectedPostIds: state.selectedPostIds.includes(id)
					? state.selectedPostIds.filter((pid) => pid !== id)
					: [...state.selectedPostIds, id],
			}));
		},

		clearSelectedPostIds() {
			set({ selectedPostIds: [] });
		},
	};
});
