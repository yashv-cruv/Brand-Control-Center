import { TPaginationConfig } from './pagination-config-type';

export type IUser = {
	member_id: string;
	name: string | null;
	bio: string | null;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	is_brand_system_user: boolean;
	share_url: string;
	email: string;
	phone: string | null;
	no_of_community_created: number;
	no_loop_created: number;
	no_of_post_created: number;
	no_of_community_joined: number;
	user_type: number;
	no_of_loop_joined?: number;
	brand: {
		brand_id: number;
		brand_slug: string;
	};
};

export type TPagination = Omit<
	TPaginationConfig,
	'startDate' | 'endDate' | 'filters' | 'sortBy'
> & {
	sortBy: string | null;
	manageUserType: number;
	loopCollaborator: boolean;
	communityMember: boolean;
	communityBuilder: boolean;
};
