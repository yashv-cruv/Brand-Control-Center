import { create } from 'zustand';

type TLeader = {
	member_id: string;
	name: string;
	bio: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
};

type TCommunities = {
	community_id: string;
	handle: string;
	slug: string;
	name: string;
	description: string;
	color_code: string;
	text_color_code: string;
	dp: null | string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	share_url: string;
	no_of_members: number;
	no_of_loops: number;
	no_of_videos: number;
	no_of_mau: number;
	created_at: string;
	position: number;
	leader: TLeader;
	is_ai_generated: boolean;
};

type TCommunity = {
	community_id: string;
	handle: string;
	slug: string;
	name: string;
	type: number;
	description: string;
	color_code: string;
	welcome_loop_id: null | string;
	banner: string;
	is_community_join_requested: boolean;
	text_color_code: string;
	dp: string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	share_url: string;
	no_of_members: number;
	no_of_loops: number;
	no_of_videos: number;
	categories: any[];
	is_ai_generated: boolean;
	social_links: {
		social_web_url: null | string;
		twitter: {
			id: null | string;
			url: string | null;
		};
		linkedin: {
			id: null | string;
			url: string | null;
		};
		insta: {
			id: null | string;
			url: string | null;
		};
		discord_url: string | null;
		reddit_id: {
			id: string | null;
		};
	};
	leader: {
		member_id: string;
		nickname: string;
		name: string;
		bio: null | string;
		is_brand_system_user: boolean;
		is_avatar: boolean;
		role: number;
		profile_image: string;
		profile_image_s: string;
		profile_image_m: string;
		profile_image_l: string;
		brand: {
			brand_id: number;
			brand_slug: string;
		};
	};
	guidelines: any[];
	brand_guidelines: {
		id: number;
		position: number;
		title: string;
		guideline_id: number;
		description: string;
	}[];
	moderators: any[];
	brand: {
		brand_id: number;
		name: string;
		subdomain: string;
		logo: string;
		created_at: number;
		brand_web_logo: string;
		favicon: string;
		brand_system_user_id: string;
		brand_slug: string;
	};
	actions: {
		action_id: number;
		access_type_id: number;
	}[];
	setup: {
		steps: {
			id: number;
			is_completed: boolean;
			timestamp: number;
		}[];
	};
	logged_in_user_role: number;
	is_loop_creation_allowed: boolean;
};

export type TMember = {
	member_id: string;
	status: number;
	name: string;
	bio: string;
	nickname: string;
	username?: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	profile_image_m: string;
	profile_image_l: string;
	role: number;
	mobile: string;
	email: string;
	is_brand_system_user: boolean;
	brand: {
		brand_id: number;
		brand_slug: string;
	};
	is_member: boolean;
};

type TLoops = {
	chat_id: string;
	type: number;
	slug: string;
	share_url: string;
	settings: {
		discoverable: boolean;
	};
	latest_message_at: string;
	is_ai_generated: boolean;
	template_id: string | null;
	is_welcome_loop: boolean;
	group: {
		group_id: string;
		group_name: string;
		group_description: string;
		color_code: string;
		text_color_code: string;
		no_of_members: number;
		no_of_subscribers: number;
		no_of_views: number;
		members: TMember[];
		dp: string | null;
		dp_s: string;
		dp_m: string;
		dp_l: string;
	};
	latest_messages: Message[];
	member_info: string | null;
	is_subscriber: boolean;
	is_post_allowed: boolean;
	is_view_allowed: boolean;
	unread_message_count: number;
	position: number | null;
};

type Message = {
	message_id: string;
	message_at: string;
	slug: string;
	owner: {
		member_id: string;
		username: string;
	};
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
};

type TStats = {
	members: number;
	groups: number;
	posts: number;
};

type StatesType = {
	communities: TCommunities[];
	community: TCommunity | null;
	communityMembers: TMember[];
	communityLoops: TLoops[];
	noOfCommunities: number;
	pinCommunities: TCommunities[];
	stats: TStats;
};

type ActionType = {
	setCommunities: (communities: TCommunities[]) => void;
	setCommunity: (community: TCommunity | null) => void;
	setCommunityMembers: (communityMembers: TMember[]) => void;
	setCommunityLoops: (communityLoops: TLoops[]) => void;
	setNoOfCommunities: (no: number) => void;
	setPinCommunities: (pinCommunities: any) => void;
	deleteCommunityLoop: (id: string) => void;
	deleteCommunity: (id: string) => void;
	removeMemberFromMembers: ({ id, role }: { id: string; role: number }) => void;
	setStats: (stats: TStats) => void;
	resetStore: () => void;
};

const initialStates: StatesType = {
	communities: [],
	community: null,
	communityMembers: [],
	communityLoops: [],
	noOfCommunities: 0,
	pinCommunities: [],
	stats: {
		members: 0,
		groups: 0,
		posts: 0,
	},
};

// create store
export const useManageCommunitiesStore = create<StatesType & ActionType>((set) => {
	return {
		...initialStates,
		setCommunities(communities) {
			set({ communities });
		},
		setCommunity(community) {
			set({ community });
		},
		setCommunityMembers(communityMembers) {
			set({ communityMembers });
		},
		setCommunityLoops(communityLoops) {
			set({ communityLoops });
		},
		setNoOfCommunities(no) {
			set({ noOfCommunities: no });
		},
		setPinCommunities(pinCommunities) {
			set({ pinCommunities });
		},
		setStats(stats) {
			set({ stats });
		},
		deleteCommunityLoop(id) {
			set((state) => {
				const updatedLoops = state.communityLoops.filter((loop) => loop.chat_id !== id);
				const updatedGroupsCount = Math.max(state.stats.groups - 1, 0);
				return {
					...state,
					stats: { ...state.stats, groups: updatedGroupsCount },
					communityLoops: updatedLoops,
					community: {
						...state.community,
						no_of_loops: updatedGroupsCount,
					} as typeof state.community,
				};
			});
		},
		deleteCommunity(id) {
			if (!id) return;
			set((state) => ({
				...state,
				communities: state.communities.filter((community) => community.community_id !== id),
			}));
		},
		removeMemberFromMembers({ id, role }) {
			if (!id) return;

			// ON MODERATOR REMOVE IT WILL BE CONVERT INTO MEMBER
			if (role === 3) {
				set((state) => {
					const updatedList = state.community?.moderators.filter(
						(mod) => mod.member_id !== id,
					);
					const updateMembersCount = Math.max(state.stats.members - 1, 0);
					return {
						...state,
						stats: { ...state.stats, members: updateMembersCount },
						community: {
							...state.community,
							moderators: updatedList,
							no_of_members: updateMembersCount,
						} as TCommunity,
						communityMembers: state.communityMembers.map((mem) =>
							mem.member_id === id ? { ...mem, role: 2 } : mem,
						),
					};
				});
			}

			// ON MEMBER REMOVE IT WILL REMOVED FROM THE LIST
			if (role === 2) {
				set((state) => {
					const updatedList = state.communityMembers.filter(
						({ member_id }) => member_id !== id,
					);
					const updateMembersCount = Math.max(state.stats.members - 1, 0);
					return {
						...state,
						communityMembers: updatedList,
						stats: { ...state.stats, members: updateMembersCount },
						community: {
							...state.community,
							no_of_members: updateMembersCount,
						} as TCommunity,
					};
				});
			}
		},
		resetStore() {
			set({ ...initialStates });
		},
	};
});
