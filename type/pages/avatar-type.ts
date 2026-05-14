export type IAvatar = {
	id: string;
	name: string;
	headline: string;
	voice_name: string;
	thumbnail_url: string;
	preview_voice: string;
	traits: string[];
	selected: boolean;
	status: 'completed' | 'processing' | 'error' | 'failed';
	error: {
		face: string;
		voice: string;
	};
	is_library: boolean;
};

export type PaginationConfigTypeAvatar = {
	brand_id: number | undefined;
	filter: string;
	page: number;
	limit: number;
};

export type ExistingAvatarDetailsType = {
	avatar_id: string;
	stage_status: StageStatus;
	is_active: boolean;
	persona: Persona;
	error: {
		face: string | null;
		voice: string | null;
	};
	assets: Asset[];
};

export type StageStatus = {
	persona: 'completed' | 'incomplete' | 'pending' | 'processing';
	face: 'completed' | 'incomplete' | 'pending' | 'processing';
	voice: 'completed' | 'incomplete' | 'pending' | 'processing';
};

export type Persona = {
	name: string;
	headline: string;
	expertise: string;
	traits: string;
	gender: 'male' | 'female' | 'non-binary';
};

export type Asset = {
	asset_id: string;
	asset_type: 'face' | 'voice';
	asset_name: string;
	preview_voice: string;
	is_active: boolean;
	is_approved?: boolean;
	status?: string;
	metadata: {
		message?: string | null;
		voice_file_name?: string;
	};
	library: boolean;
	public_url: string;
	dp_public_url?: string;
	message?: string | null;
};

export type AvatarData = {
	avatar_id: string;
	asset_id: string;
	asset_type: string;
	presigned_url: string;
	mimetype: string;
	media_key: string;
};

export const traits = [
	'Friendly',
	'Approachable',
	'Knowledgeable',
	'Professional',
	'Trustworthy',
	'Innovative',
	'Creative',
	'Fun/Festive',
	'Playful',
	'Humorous',
	'Elegant',
	'Sophisticated',
	'Bold',
	'Smart/Intelligent',
	'Sexy',
	'Cool/Hip',
	'Powerful',
	'Helpful',
	'Caring',
	'Compassionate',
	'Simple',
	'Modest',
	'Happy',
	'Whimsical/Quirky',
];
