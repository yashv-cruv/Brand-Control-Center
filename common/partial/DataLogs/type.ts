export type PaginationConfigDataLogType = {
	brand_id?: number | undefined;
	filter_social_ids?: string[] | undefined;
	filter_brand_ids?: string[] | undefined;
	app?: 'social_import' | 'daily_curation' | 'link_to_video';
	from_date?: string | null;
	to_date?: string | null;
	status?: string | null;
	page: number;
	limit: number;
};

type SocialStatus = 'completed' | 'failed';

type Social = {
	brand_id: number;
	handle: string;
	platform: string;
	status: SocialStatus;
};

type Metrics = {
	total_brands: number;
	total_submitted: number;
	total_imported: number;
	total_approved: number;
};

type Brand = {
	brand_id: number;
	logo: string | null;
	name: string;
};

type Task = {
	task_id: string;
	status: 'completed' | 'failed';
	created_at: string; // ISO date string
	socials: Social[];
	note: string;
	brands: Brand[];
	metrics: Metrics;
	imported_by: string;
	message?: string;
	short_message?: string;
	scheduler_id?: string | null;
	scheduler_name?: string | null;
};

export type TaskLogs = Task;

export type PaginationConfigUploadsDataLogType = {
	brand_id?: number | undefined;
	source?: 'gdrive' | 'dropbox' | 'local' | 's3' | 'all' | 'rss' | 'json' | 'xml';
	from_date?: string | null;
	to_date?: string | null;
	status?: string | null;
	page: number;
	limit: number;
};

export type UploadsLog = {
	task_id: string;
	name: string;
	source: string;
	status: 'failed' | 'completed' | 'processing';
	created_at: string;
	is_approved: boolean;
	note: string;
	imported_by: string;
	message?: string;
	short_message?: string;
	total_imported?: number;
	total_approved?: number;
	scheduler_id?: string | null;
	scheduler_name?: string | null;
};

export type PaginationConfigClipItDataLogType = {
	brand_id?: number | undefined;
	source?: 'gdrive' | 'dropbox' | 'local' | 's3' | 'all';
	from_date?: string | null;
	to_date?: string | null;
	status?: string | null;
	page: number;
	limit: number;
};

export type ClipItLog = {
	task_id: string;
	name: string;
	source: string;
	status: 'failed' | 'completed' | 'processing';
	created_at: string;
	total_count: number;
	approved_count: number;
	note: string;
	imported_by: string;
	generated_at: string;
	message?: string;
	short_message?: string;
};

export type SIBrandsFilter = {
	brand_id: number;
	name: string;
	logo: string;
};

export type SISocialsFilter = {
	social_id: string;
	handle: string;
	platform: string;
};
