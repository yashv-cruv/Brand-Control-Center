export const SPONSORSHIP_STATUSES = ['live', 'expired', 'scheduled', 'paused', 'draft'] as const;
export type TSponsorshipStatus = (typeof SPONSORSHIP_STATUSES)[number];
export type TSponsorshipStatusForUpdate = 'active' | 'paused' | 'draft';

export const SPONSORSHIP_TYPES = [
	'sponsored_post',
	'sponsored_takeover',
	'session_takeover',
] as const;
export type TSponsorshipType = (typeof SPONSORSHIP_TYPES)[number];

export const SPONSORSHIP_ENVS = ['web', 'ios', 'android', 'mobileweb'] as const;
export type TSponsorshipEnv = (typeof SPONSORSHIP_ENVS)[number];

export const SELECT_ALL_ENV = 'select-all' as const;
export type TEnvOption = TSponsorshipEnv | typeof SELECT_ALL_ENV;

export const SPONSORSHIP_PACING = ['asap', 'evenly'] as const;
export type TSponsorshipPacing = (typeof SPONSORSHIP_PACING)[number];

export const PAYMENT_TYPES = [
	'publisher_direct_payout',
	'genuin_payout',
	'retail_media_trade',
] as const;
export type TPaymentType = (typeof PAYMENT_TYPES)[number];

const SPONSORSHIP_TYPE_DEFINITIONS: {
	type: TSponsorshipType;
	label: string;
	disabled?: boolean;
}[] = [
	{ type: 'sponsored_post', label: 'Sponsored Post' },
	{ type: 'sponsored_takeover', label: 'Sponsored Takeover' },
	{ type: 'session_takeover', label: 'Session Takeover', disabled: true },
];

export const SPONSORSHIP_TYPE_LABELS: Record<string, string> = Object.fromEntries(
	SPONSORSHIP_TYPE_DEFINITIONS.map(({ type, label }) => [type, label]),
);

/** For <CustomSelect options={...}> */
export const SPONSORSHIP_TYPE_OPTIONS = SPONSORSHIP_TYPE_DEFINITIONS.map(
	({ type, label, disabled }) => ({ value: type, label, ...(disabled && { disabled }) }),
);

/** For <CheckboxFilter options={...}> */
export const SPONSORSHIP_TYPE_FILTER_OPTIONS = SPONSORSHIP_TYPE_DEFINITIONS.map(
	({ type, label, disabled }) => ({ id: type, name: label, ...(disabled && { disabled }) }),
);

export const ENV_LABELS: Record<string, string> = {
	mobileweb: 'Mobile Web',
	web: 'Desktop Web',
	ios: 'iOS',
	android: 'Android',
};

export type TEnvironmentOption = { value: TEnvOption; label: string };

export const ENVIRONMENT_SELECT_ALL: TEnvironmentOption = {
	value: SELECT_ALL_ENV,
	label: 'All Environments',
};

export const ENVIRONMENT_OPTIONS: TEnvironmentOption[] = SPONSORSHIP_ENVS.map((env) => ({
	value: env,
	label: ENV_LABELS[env],
}));

export const PAYMENT_TYPE_LABELS: Record<string, string> = {
	brand_payment_gateway: 'Brand Payment Gateway',
	publisher_direct_payout: 'Publisher Direct Payout',
	genuin_payout: 'Genuin Payout',
	retail_media_trade: 'Retail Media Trade',
};

export const PAYMENT_TYPE_OPTIONS = [
	{ value: 'publisher_direct_payout', label: 'Publisher Direct Payout' },
	{ value: 'genuin_payout', label: 'Genuin Payout', disabled: true },
	{ value: 'retail_media_trade', label: 'Retail Media Trade', disabled: true },
];

export const STATUS_OPTIONS = [
	{ id: 'live', name: 'Live' },
	{ id: 'pending_approval', name: 'Pending for approval', disabled: true },
	{ id: 'draft', name: 'Draft' },
	{ id: 'expired', name: 'Expired' },
	{ id: 'paused', name: 'Paused' },
	{ id: 'scheduled', name: 'Scheduled to go live' },
];

export const STATUS_FOR_UPDATE: Record<TSponsorshipStatus, TSponsorshipStatusForUpdate> = {
	live: 'active',
	paused: 'paused',
	draft: 'draft',
	scheduled: 'active',
	expired: 'active',
};

export const API_ERROR_MESSAGES: Record<string, { title: string; subtitle: string }> = {
	'5300': {
		title: 'Failed to update sponsorship.',
		subtitle: 'This sponsorship is already live and some changes are not allowed.',
	},
	'5301': {
		title: 'Failed to update sponsorship status.',
		subtitle: 'Some required fields are missing. Complete them to update the status.',
	},
	'5302': {
		title: 'Failed to activate sponsorship.',
		subtitle: 'The end date has already passed. Update the dates to make the sponsorship live.',
	},
};

export function getApiErrorMessage(
	errorCode: string,
	fallbackMessage: { title: string; subtitle: string } = {
		title: 'Error!',
		subtitle: 'Failed to save changes. Try again',
	},
): { title: string; subtitle: string } {
	const mapped = errorCode ? API_ERROR_MESSAGES[errorCode] : undefined;

	if (!mapped) {
		return fallbackMessage;
	}

	return mapped;
}
