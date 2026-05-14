export type ImportFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly';
export type PostFrequency = 'postDaily' | 'postWeekly' | 'postMonthly';
export type PostFrequencyEdit = 'hourly' | 'daily' | 'weekly' | 'monthly';
export type PostingType = 'draft' | 'auto_publish' | 'scheduled';

export type Handle = {
	id: string;
	name: string;
	username: string;
	avatar: string;
	selected: boolean;
};

export type CommunityGroupMap = {
	community_id: string;
	group_id: string[];
};

export type Scheduler = {
	id: string;
	name: string;
	rssUrl: string;
	status: boolean;
	handles: Handle[];

	// Import frequency
	importFrequency: ImportFrequency;
	importDay: any;
	importTime: string;
	importTimeZone: string;

	// Post
	postingType: PostingType;
	postFrequency: PostFrequency;
	postDay?: any;
	postTime?: string;
	postTimeZone?: string;
};

export type FormValues = {
	schedulers: Scheduler[];
};

export type InfoMassage = {
	postingType: PostingType;
	importFrequency: ImportFrequency;
	postFrequency?: PostFrequency;
	values?: FormValues;
};

export type Frequency = {
	frequency_type?: string;
	time_to_run?: string;
	time_zone?: string;
	interval_hours?: number;
	day_of_week?: number;
	day_of_month?: number;
};

export type SchedulerList = {
	id: string;
	title: string;
	community_group_mapping: CommunityGroupMap[];
	frequency: Frequency;
	posting: {
		posting_type: string;
		frequency: Frequency;
	};
	socials?: any[];
	status: string;
	no_of_communities: number;
	no_of_groups: number;
	source?: string;
};

export type Option = {
	id: string;
	label: string;
	value: string;
	description?: string;
	disabled?: boolean;
};

export type Posting = {
	posting_type: string;
	frequency?: Frequency;
};
