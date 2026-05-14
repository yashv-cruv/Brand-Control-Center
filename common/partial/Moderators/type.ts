export type AdSlot = {
	start: number;
	end: number;
	image?: string;
};

export type IQueuedModerationData = {
	created_at: string;
	ids: string[];
	content_id: number;
	content_type: number;
	content_parent_id: number;
	flagged_by: string;
	flag_count: string;
	owner: string;
	all_violation_list: string;
	video_created_at: string;
	community_name: string;
	community_handle: string;
	group_name: string;
	video_title: any;
	thumbail_url: string;
	comment_thumbail_url: any;
	comment_type: any;
	comment_text: any;
	content: Content;
};

export type Content = {
	created_at: string;
	description_text: string;
	thumbail_url: string;
	group_name: string;
	community_name: string;
};

export type IFilter = {
	label: string;
	type: string;
};

export type TDateRange = {
	startDate: Date | undefined;
	endDate: Date | undefined;
	key?: 'selection';
};

export type TPaginationConfig = {
	queryString: string | null;
	limit: number;
	pageNo: number;
	startDate?: TDateRange['startDate'];
	endDate?: TDateRange['endDate'];
	filters?: {
		[key: string]: string[] | [];
	};
};

export type TUserPaginationConfig = {
	queryString: string | null;
	limit: number;
	pageNo: number;
	startDate?: TDateRange['startDate'];
	endDate?: TDateRange['endDate'];
	filters?: {
		[key: string]: string[] | [];
	};
	requestType: number;
	sort_by?: string | null;
	sort_dir?: 'asc' | 'desc' | null | undefined;
};

export type TCategory = {
	id: string;
	label: string;
	type?: string;
};

export type TFilterConfig = {
	[key: string]: {
		label: string;
		allowMultipleSelection?: boolean;
		categories: TCategory[];
	};
};

export type TUserReqQueued = {
	type: number;
	status: number;
	id: string;
	created_at: string;
	user_details: {
		uuid: string;
		nickname: string;
		email: string;
		profile_image: string;
		is_avatar: boolean;
	};
	brand: {
		_id: string;
		brand_seq_id: number;
		name: string;
		logo: string;
		master_user_uuid: string;
		nickname: string;
	};
	community: {
		uuid: string;
		handle: string;
		name: string;
		type: number;
		share_url: string;
	};
	group: {
		uuid: string;
		name: string;
		share_url: string;
	};
};

export type TUserReqHistory = {
	type: number;
	status: number;
	id: string;
	created_at: string;
	user_details: {
		uuid: string;
		nickname: string;
		name: string;
		email: string;
		profile_image: string;
		is_avatar: boolean;
	};
	action_at: string;
	action_by_user_details: {
		email: string;
		nickname: string;
	};
};

export type TDateRangeM = {
	startDate: Date | null;
	endDate: Date | null;
	key: string;
};

export type PaginationConfigM = {
	queryString?: string | null;
	limit: number;
	pageNo: number;
	sort_by?: string | null;
	sort_dir?: string | null;
	filter?: string[] | null;
	from_date?: TDateRange['startDate'];
	to_date?: TDateRange['endDate'];
};

export type TFilterTabM = {
	id: string;
	label: string;
	filters: { id: string; label: string }[];
};

export type TTab = { title: string; id: string; count?: number | null };

export type Root = TComment[];

export type TComment = {
	comment_id: number;
	created_at: string;
	sender_uuid: string;
	sender_nickname: string;
	sender_profile_image: string;
	sender_is_avatar: boolean;
	id: number;
	identifier: string;
	comment_type: number;
	comment_text: string;
	s3_key: any;
	feedback: TFeedback;
	summary_text: string;
};

export type TFeedback = {
	ai: TAI[];
	users: TUser[];
};

export type TAI = {
	id: number;
	content_id: number;
	feedback: AiFeedback[];
	created_at: string;
};

export type AiFeedback = {
	text: string;
	content: TContent;
};

export type TContent = {
	type: number;
	result: TResult[];
	brand_id: number;
	content_id: string;
};

export type TResult = {
	type: string;
	source: TSource[];
	violated: boolean;
	sentiment?: number;
};

export type TSource = {
	type: string;
	details: TDetail[];
	transcript: any;
};

export type TDetail = {
	violations: TViolation[];
};

export type TViolation = {
	text: string;
	label: string;
	score: number;
	reason: string;
	guideline_title?: string;
	guideline_description?: string;
};

export type TUser = {
	id: number;
	content_id: number;
	feedback: TUserFeedback[];
	created_at: string;
	nickname: string;
	user_id: number;
	profile_image: string;
	is_avatar: boolean;
};

export type TUserFeedback = {
	text: string;
	type: number;
};
