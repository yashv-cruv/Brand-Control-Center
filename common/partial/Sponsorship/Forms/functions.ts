import * as Yup from 'yup';
import { TCreateSponsorshipPayload } from '@lib/api/v2/sponsorship';
import { flexibleUrlRegex } from '@lib/regex';
import { TFormValues } from './types';
import { SPONSORSHIP_ENVS, STATUS_FOR_UPDATE } from '../constants';

export const prepareUpdatePayload = (
	currentValues: TFormValues,
	initialValues: TFormValues,
	currentSelectedPostIds: string[],
	initialSelectedPostIds: string[],
	sponsorshipType: string,
): Partial<TCreateSponsorshipPayload> => {
	const payload: Partial<TCreateSponsorshipPayload> = {};

	// Check each field for changes
	if (currentValues.title !== initialValues.title) {
		payload.title = currentValues.title;
	}

	if (sponsorshipType !== initialValues.type) {
		payload.type = currentValues.type;
	}

	if (JSON.stringify(currentValues.brand) !== JSON.stringify(initialValues.brand)) {
		payload.brand_ids = currentValues.brand?.brand_id ? [currentValues.brand.brand_id] : [];
	}

	if (JSON.stringify(currentValues.placements) !== JSON.stringify(initialValues.placements)) {
		payload.placements = currentValues.placements;
	}

	if (JSON.stringify(currentValues.embeds) !== JSON.stringify(initialValues.embeds)) {
		payload.embeds = currentValues.embeds;
	}

	if (JSON.stringify(currentValues.environments) !== JSON.stringify(initialValues.environments)) {
		payload.environments = currentValues.environments;
	}

	if (currentValues.gtm_track_id !== initialValues.gtm_track_id) {
		payload.gtm_track_id = (currentValues.gtm_track_id || null) as string;
	}

	if (currentValues.pixel_url !== initialValues.pixel_url) {
		payload.pixel_url = (currentValues.pixel_url || null) as string;
	}

	if (currentValues.video_cpm !== initialValues.video_cpm) {
		payload.video_cpm = Number(currentValues.video_cpm);
	}

	if (currentValues.budget !== initialValues.budget) {
		payload.budget = Number(currentValues.budget);
	}

	if (currentValues.start_date !== initialValues.start_date) {
		payload.start_date = currentValues.start_date;
	}

	if (currentValues.end_date !== initialValues.end_date) {
		payload.end_date = currentValues.end_date;
	}

	if (currentValues.payment_type !== initialValues.payment_type) {
		payload.payment_type =
			currentValues.payment_type as TCreateSponsorshipPayload['payment_type'];
	}

	if (
		sponsorshipType === 'sponsored_takeover' &&
		currentValues.allow_content_after_takeover !== initialValues.allow_content_after_takeover
	) {
		payload.allow_content_after_takeover = currentValues.allow_content_after_takeover;
	}

	// Only include the aggressive preset field if it's true and the alert is shown, to avoid accidentally deactivating it without the user seeing the alert
	if (currentValues.is_activate_aggressive_preset) {
		payload.is_activate_aggressive_preset = currentValues.is_activate_aggressive_preset;
	}

	if (JSON.stringify(currentSelectedPostIds) !== JSON.stringify(initialSelectedPostIds)) {
		payload.video_ids = currentSelectedPostIds;
	}

	// if (!'active, paused, draft'.includes(currentValues.status)) {
	if (currentValues.status !== initialValues.status) {
		payload.status = STATUS_FOR_UPDATE[currentValues.status];
	}

	return payload;
};

export const INITIAL_VALUES: TFormValues = {
	title: '',
	type: 'sponsored_post',
	status: 'draft',
	brand: null,
	placements: null,
	embeds: null,
	environments: SPONSORSHIP_ENVS as any,
	gtm_track_id: '',
	pixel_url: '',
	video_cpm: '',
	budget: '',
	start_date: '',
	end_date: '',
	pacing: 'asap', // asap | evenly
	payment_type: 'publisher_direct_payout',
	allow_content_after_takeover: true,

	// When new Sponsorship
	selectedEmbeds: null,
	selectedPlacements: null,
	selectedPostIds: [],
};

const arrayOrNull = Yup.array().of(Yup.string()).nullable();

/**
 * @param validateStartDateAsFuture – true for new sponsorships and when status is 'draft' or 'expired'
 * @param isLive – when true, start_date is disabled in the UI so all its validations are skipped
 */
export const createSponsorshipValidationSchema = (
	validateStartDateAsFuture: boolean,
	isLive: boolean,
) =>
	Yup.object({
		title: Yup.string()
			.required('Required field')
			.test('not-only-spaces', 'Invalid title', (value) => value?.trim() !== ''),

		brand: Yup.object().required('Required field'),

		placements: arrayOrNull,
		embeds: arrayOrNull,

		environments: Yup.array().min(1, 'Required field').required('Required field'),

		gtm_track_id: Yup.string().matches(/\S/, 'Invalid ID').nullable(),
		pixel_url: Yup.string().matches(flexibleUrlRegex, 'Invalid URL').nullable(),

		video_cpm: Yup.string()
			.test('is-valid-range', 'CPM should be between $10-$1000', (value) => {
				const num = Number(value);
				return !Number.isNaN(num) && num >= 10 && num <= 1000;
			})
			.required('Required field'),

		budget: Yup.string()
			.test('is-valid-range', 'Budget should be between $10-$1000000', (value) => {
				const num = Number(value);
				return !Number.isNaN(num) && num >= 10 && num <= 1000000;
			})
			.required('Required field'),

		start_date: Yup.string()
			.required('Required field')
			.test('start-date-future', 'Start date must be in the future', (value) => {
				if (isLive || !validateStartDateAsFuture) return true;
				if (!value) return true; // let required handle the empty case
				return new Date(value) > new Date();
			})
			.test(
				'start-date-before-end-date',
				'Start date must be before end date',
				function (value) {
					if (isLive) return true;
					// eslint-disable-next-line @typescript-eslint/naming-convention
					const { end_date } = this.parent as { end_date: string };
					if (!value || !end_date) return true;
					return new Date(value) < new Date(end_date);
				},
			)
			.test(
				'start-date-24h-before-end',
				'Start and end date must have at least 24 hours gap',
				function (value) {
					if (isLive) return true;
					// eslint-disable-next-line @typescript-eslint/naming-convention
					const { end_date } = this.parent as { end_date: string };
					if (!value || !end_date) return true;
					const diffMs = new Date(end_date).getTime() - new Date(value).getTime();
					return diffMs >= 24 * 60 * 60 * 1000;
				},
			),

		end_date: Yup.string()
			.required('Required field')
			.test('end-date-future', 'End date must be in the future', (value) => {
				if (!value) return true; // let required handle the empty case
				return new Date(value) > new Date();
			})
			.test(
				'end-date-24h-after-start',
				'Start and end date must have at least 24 hours gap',
				function (value) {
					// eslint-disable-next-line @typescript-eslint/naming-convention
					const { start_date } = this.parent as { start_date: string };
					if (!value || !start_date) return true;
					const diffMs = new Date(value).getTime() - new Date(start_date).getTime();
					return diffMs >= 24 * 60 * 60 * 1000;
				},
			),
	}).test('placements-embeds-not-both-empty-arrays', 'Required field', function (values) {
		const { placements, embeds } = values || {};

		const isEmptyArray = (val: any) => Array.isArray(val) && val.length === 0;

		// 🚨 ONLY fail when BOTH are empty arrays (not null)
		if (isEmptyArray(placements) && isEmptyArray(embeds)) {
			return this.createError({
				path: 'placements',
				message: 'Required field',
			});
		}

		return true;
	});
