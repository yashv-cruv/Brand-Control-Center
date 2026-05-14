export type Group = {
	id: string;
	name: string;
	createdBy: string;
	createdAt: number; // timestamp
	members: { profileImg: string }[];
	description: string;
	stats: {
		posts: number;
		views: number;
	};
	community?: {
		id: string;
	};
};

export type Community = {
	id: string;
	name: string;
	handle?: string;
	description: string;
	dp: string;
	banner: string;
	type: number;
	stats: {
		members: number;
		groups: number;
		posts: number;
	};
};

export type Brand = {
	dp: string;
	name: string;
};
