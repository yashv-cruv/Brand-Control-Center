export interface ImportStatusData {
	social_import: SocialImport;
	uploads: Uploads;
	clipit: Clipit;
}

export interface SocialImport {
	is_processing: boolean;
	status: string;
	task_id: string;
}

export interface Uploads {
	is_processing: boolean;
	status: string;
	task_id: string;
}

export interface Clipit {
	is_processing: boolean;
	status: string;
	task_id: string;
}
