import { describe, it, expect } from 'vitest';

import {
	mapSocialItemsToHandlesByBrand,
	mergeHandlesByBrand,
	buildBrandSocialPayload,
	capitalize,
	formatCommunityGroupLabel,
	filterBrandsBySelectedHandles,
	mergeSocialItems,
	syncSocialItemsWithHandles,
	formatTimeTo12Hour,
	addMinutesToTime,
	mapPostingFrequency,
	mapPostingFrequencyEdit,
	parseTimeFrom12Hour,
	getUploadSource,
	getSourceLabel,
	getPostingInfoMessage,
} from '../functions';
import type { ImportFrequency, PostFrequency, PostingType } from '../type';

// ─── mapSocialItemsToHandlesByBrand ──────────────────────────────────────────
describe('mapSocialItemsToHandlesByBrand', () => {
	it('maps brands with checked children to handlesByBrand', () => {
		const socialItems = [
			{
				brandId: 1,
				children: [
					{ value: 'h1', checked: true },
					{ value: 'h2', checked: false },
				],
			},
		];
		expect(mapSocialItemsToHandlesByBrand(socialItems)).toEqual({ '1': ['h1'] });
	});

	it('skips brands whose children are all unchecked', () => {
		const socialItems = [
			{
				brandId: 2,
				children: [{ value: 'h3', checked: false }],
			},
		];
		expect(mapSocialItemsToHandlesByBrand(socialItems)).toEqual({});
	});

	it('handles multiple brands', () => {
		const socialItems = [
			{ brandId: 1, children: [{ value: 'h1', checked: true }] },
			{
				brandId: 2,
				children: [
					{ value: 'h2', checked: true },
					{ value: 'h3', checked: true },
				],
			},
		];
		expect(mapSocialItemsToHandlesByBrand(socialItems)).toEqual({
			'1': ['h1'],
			'2': ['h2', 'h3'],
		});
	});

	it('returns empty object when socialItems is empty', () => {
		expect(mapSocialItemsToHandlesByBrand([])).toEqual({});
	});

	it('returns empty object when socialItems is an empty array', () => {
		expect(mapSocialItemsToHandlesByBrand([])).toEqual({});
	});
});

// ─── mergeHandlesByBrand ─────────────────────────────────────────────────────
describe('mergeHandlesByBrand', () => {
	it('merges two handle mappings without duplicates', () => {
		const base = { '1': ['h1', 'h2'] };
		const incoming = { '1': ['h2', 'h3'], '2': ['h4'] };
		expect(mergeHandlesByBrand(base, incoming)).toEqual({
			'1': ['h1', 'h2', 'h3'],
			'2': ['h4'],
		});
	});

	it('adds new brands from incoming that are not in base', () => {
		const base = {};
		const incoming = { '5': ['h10'] };
		expect(mergeHandlesByBrand(base, incoming)).toEqual({ '5': ['h10'] });
	});

	it('keeps base brands that are not in incoming', () => {
		const base = { '1': ['h1'] };
		const incoming = { '2': ['h2'] };
		expect(mergeHandlesByBrand(base, incoming)).toEqual({ '1': ['h1'], '2': ['h2'] });
	});

	it('does not mutate the base object', () => {
		const base = { '1': ['h1'] };
		mergeHandlesByBrand(base, { '1': ['h2'] });
		expect(base).toEqual({ '1': ['h1'] });
	});
});

// ─── buildBrandSocialPayload ─────────────────────────────────────────────────
describe('buildBrandSocialPayload', () => {
	it('converts handlesByBrand to the API payload format', () => {
		const handlesByBrand = { '1': ['h1', 'h2'], '2': ['h3'] };
		const result = buildBrandSocialPayload(handlesByBrand);
		expect(result).toEqual([
			{ brand_id: 1, social_id: ['h1', 'h2'] },
			{ brand_id: 2, social_id: ['h3'] },
		]);
	});

	it('returns an empty array for empty input', () => {
		expect(buildBrandSocialPayload({})).toEqual([]);
	});

	it('converts brand_id to a number', () => {
		const result = buildBrandSocialPayload({ '42': ['h1'] });
		expect(result[0].brand_id).toBe(42);
		expect(typeof result[0].brand_id).toBe('number');
	});
});

// ─── capitalize ──────────────────────────────────────────────────────────────
describe('capitalize', () => {
	it('capitalizes the first letter and lowercases the rest', () => {
		expect(capitalize('hello')).toBe('Hello');
		expect(capitalize('WORLD')).toBe('World');
		expect(capitalize('hELLO')).toBe('Hello');
	});

	it('returns empty string for empty input', () => {
		expect(capitalize('')).toBe('');
	});

	it('handles single character input', () => {
		expect(capitalize('a')).toBe('A');
		expect(capitalize('Z')).toBe('Z');
	});
});

// ─── formatCommunityGroupLabel ───────────────────────────────────────────────
describe('formatCommunityGroupLabel', () => {
	it('formats community and group counts into a readable label', () => {
		expect(formatCommunityGroupLabel(3, 5)).toBe('3 Communities, 5 Groups');
	});

	it('handles zero values', () => {
		expect(formatCommunityGroupLabel(0, 0)).toBe('0 Communities, 0 Groups');
	});

	it('handles large numbers', () => {
		expect(formatCommunityGroupLabel(100, 200)).toBe('100 Communities, 200 Groups');
	});
});

// ─── filterBrandsBySelectedHandles ───────────────────────────────────────────
describe('filterBrandsBySelectedHandles', () => {
	const allBrands = [
		{
			brandId: 1,
			children: [{ value: 'h1' }, { value: 'h2' }],
		},
		{
			brandId: 2,
			children: [{ value: 'h3' }],
		},
	];

	it('returns only brands with selected handles and marks them as checked', () => {
		const result = filterBrandsBySelectedHandles(allBrands, { 1: ['h1'] });
		expect(result).toHaveLength(1);
		expect(result[0].checked).toBe(true);
		expect(result[0].mixed).toBe(false);
	});

	it('marks matching children as checked', () => {
		const result = filterBrandsBySelectedHandles(allBrands, { 1: ['h1'] });
		expect(result[0].children[0].value).toBe('h1');
		expect(result[0].children[0].checked).toBe(true);
	});

	it('excludes children not in handlesByBrand', () => {
		const result = filterBrandsBySelectedHandles(allBrands, { 1: ['h1'] });
		expect(result[0].children).toHaveLength(1);
	});

	it('returns empty array when no brands match handlesByBrand', () => {
		const result = filterBrandsBySelectedHandles(allBrands, { 99: ['h99'] });
		expect(result).toHaveLength(0);
	});

	it('returns empty array when handlesByBrand is empty', () => {
		const result = filterBrandsBySelectedHandles(allBrands, {});
		expect(result).toHaveLength(0);
	});
});

// ─── syncSocialItemsWithHandles ───────────────────────────────────────────────
describe('syncSocialItemsWithHandles', () => {
	const allBrands = [
		{
			brandId: 1,
			children: [{ value: 'h1' }, { value: 'h2' }],
		},
		{
			brandId: 2,
			children: [{ value: 'h3' }],
		},
	];

	it('builds socialItems from handlesByBrand', () => {
		const result = syncSocialItemsWithHandles(allBrands, { '1': ['h1'] });
		expect(result).toHaveLength(1);
		expect(result[0]).toMatchObject({ brandId: 1, checked: true, mixed: false });
	});

	it('only includes children matching the handle IDs', () => {
		const result = syncSocialItemsWithHandles(allBrands, { '1': ['h1'] });
		expect(result[0].children).toHaveLength(1);
		expect(result[0].children[0].value).toBe('h1');
		expect(result[0].children[0].checked).toBe(true);
	});

	it('returns empty array when handlesByBrand is empty', () => {
		expect(syncSocialItemsWithHandles(allBrands, {})).toEqual([]);
	});

	it('skips brands not present in allBrands', () => {
		const result = syncSocialItemsWithHandles(allBrands, { '99': ['h99'] });
		expect(result).toHaveLength(0);
	});
});

// ─── mergeSocialItems ────────────────────────────────────────────────────────
describe('mergeSocialItems', () => {
	const allBrands = [
		{
			brandId: 1,
			children: [{ value: 'h1' }, { value: 'h2' }],
		},
	];

	it('merges new handles into existing social items', () => {
		const prev = [{ brandId: 1, children: [{ value: 'h1', checked: true }] }];
		const result = mergeSocialItems(prev, allBrands, { 1: ['h2'] });
		const brand = result.find((b: any) => b.brandId === 1);
		expect(brand.children.map((c: any) => c.value)).toContain('h1');
		expect(brand.children.map((c: any) => c.value)).toContain('h2');
	});

	it('does not duplicate existing handles', () => {
		const prev = [{ brandId: 1, children: [{ value: 'h1', checked: true }] }];
		const result = mergeSocialItems(prev, allBrands, { 1: ['h1'] });
		const brand = result.find((b: any) => b.brandId === 1);
		const h1Count = brand.children.filter((c: any) => c.value === 'h1').length;
		expect(h1Count).toBe(1);
	});

	it('adds a new brand when it was not in prevSocialItems', () => {
		const allBrandsWithExtra = [...allBrands, { brandId: 2, children: [{ value: 'h3' }] }];
		const result = mergeSocialItems([], allBrandsWithExtra, { 2: ['h3'] });
		expect(result.some((b: any) => b.brandId === 2)).toBe(true);
	});

	it('returns existing brands unchanged when handlesByBrand is empty', () => {
		const prev = [{ brandId: 1, children: [{ value: 'h1', checked: true }] }];
		const result = mergeSocialItems(prev, allBrands, {});
		expect(result).toHaveLength(1);
	});
});

// ─── formatTimeTo12Hour ───────────────────────────────────────────────────────
describe('formatTimeTo12Hour', () => {
	it('converts 24-hour time to 12-hour with AM/PM', () => {
		expect(formatTimeTo12Hour('13:30')).toBe('01:30 PM');
		expect(formatTimeTo12Hour('00:00')).toBe('12:00 AM');
		expect(formatTimeTo12Hour('12:00')).toBe('12:00 PM');
		expect(formatTimeTo12Hour('23:59')).toBe('11:59 PM');
		expect(formatTimeTo12Hour('09:15')).toBe('09:15 AM');
	});

	it('normalizes an already-formatted 12-hour AM string', () => {
		expect(formatTimeTo12Hour('11:00 AM')).toBe('11:00 AM');
	});

	it('normalizes an already-formatted 12-hour PM string', () => {
		expect(formatTimeTo12Hour('11:00 PM')).toBe('11:00 PM');
	});

	it('handles midnight edge case', () => {
		expect(formatTimeTo12Hour('00:00')).toBe('12:00 AM');
	});

	it('handles noon edge case', () => {
		expect(formatTimeTo12Hour('12:00')).toBe('12:00 PM');
	});

	it('returns empty string for empty input', () => {
		expect(formatTimeTo12Hour('')).toBe('');
	});
});

// ─── addMinutesToTime ─────────────────────────────────────────────────────────
describe('addMinutesToTime', () => {
	it('adds minutes to a time string and returns 24-hour format', () => {
		expect(addMinutesToTime('10:00', 90)).toBe('11:30');
		expect(addMinutesToTime('00:00', 0)).toBe('00:00');
		expect(addMinutesToTime('09:00', 60)).toBe('10:00');
	});

	it('handles day rollover', () => {
		expect(addMinutesToTime('23:30', 90)).toBe('01:00');
		expect(addMinutesToTime('23:00', 120)).toBe('01:00');
	});

	it('handles fractional hours (e.g. 1.5 hours = 90 minutes)', () => {
		expect(addMinutesToTime('10:00', 90)).toBe('11:30');
	});

	it('returns empty string for empty input', () => {
		expect(addMinutesToTime('', 60)).toBe('');
	});

	it('returns empty string for invalid time string', () => {
		expect(addMinutesToTime('invalid', 60)).toBe('');
	});
});

// ─── mapPostingFrequency ──────────────────────────────────────────────────────
describe('mapPostingFrequency', () => {
	it('maps postDaily to daily', () => {
		expect(mapPostingFrequency('postDaily')).toBe('daily');
	});

	it('maps postWeekly to weekly', () => {
		expect(mapPostingFrequency('postWeekly')).toBe('weekly');
	});

	it('maps postMonthly to monthly', () => {
		expect(mapPostingFrequency('postMonthly')).toBe('monthly');
	});

	it('defaults to daily when type is undefined', () => {
		expect(mapPostingFrequency(undefined)).toBe('daily');
	});
});

// ─── mapPostingFrequencyEdit ──────────────────────────────────────────────────
describe('mapPostingFrequencyEdit', () => {
	it('maps daily to postDaily', () => {
		expect(mapPostingFrequencyEdit('daily')).toBe('postDaily');
	});

	it('maps weekly to postWeekly', () => {
		expect(mapPostingFrequencyEdit('weekly')).toBe('postWeekly');
	});

	it('maps monthly to postMonthly', () => {
		expect(mapPostingFrequencyEdit('monthly')).toBe('postMonthly');
	});

	it('defaults to postDaily when type is undefined', () => {
		expect(mapPostingFrequencyEdit(undefined)).toBe('postDaily');
	});

	it('defaults to postDaily for hourly (no post-hourly mapping)', () => {
		expect(mapPostingFrequencyEdit('hourly')).toBe('postDaily');
	});
});

// ─── parseTimeFrom12Hour ──────────────────────────────────────────────────────
describe('parseTimeFrom12Hour', () => {
	it('converts PM time to 24-hour format', () => {
		expect(parseTimeFrom12Hour('2:00 PM')).toBe('14:00');
		expect(parseTimeFrom12Hour('11:30 PM')).toBe('23:30');
	});

	it('keeps 12 PM as 12:xx', () => {
		expect(parseTimeFrom12Hour('12:00 PM')).toBe('12:00');
	});

	it('converts AM time to 24-hour format', () => {
		expect(parseTimeFrom12Hour('02:30 AM')).toBe('02:30');
		expect(parseTimeFrom12Hour('9:45 AM')).toBe('09:45');
	});

	it('converts 12 AM to 00:xx', () => {
		expect(parseTimeFrom12Hour('12:00 AM')).toBe('00:00');
	});

	it('returns the value as-is when no AM/PM present (already 24-hour)', () => {
		expect(parseTimeFrom12Hour('14:30')).toBe('14:30');
	});

	it('returns empty string for undefined input', () => {
		expect(parseTimeFrom12Hour(undefined)).toBe('');
	});

	it('returns empty string for empty string', () => {
		expect(parseTimeFrom12Hour('')).toBe('');
	});
});

// ─── getUploadSource ──────────────────────────────────────────────────────────
describe('getUploadSource', () => {
	it('maps rss to uploads_rss', () => {
		expect(getUploadSource('rss')).toBe('uploads_rss');
	});

	it('maps xml to uploads_xml', () => {
		expect(getUploadSource('xml')).toBe('uploads_xml');
	});

	it('maps json to uploads_json', () => {
		expect(getUploadSource('json')).toBe('uploads_json');
	});

	it('defaults to uploads_rss for undefined', () => {
		expect(getUploadSource(undefined)).toBe('uploads_rss');
	});
});

// ─── getSourceLabel ───────────────────────────────────────────────────────────
describe('getSourceLabel', () => {
	it('maps uploads_rss to rss', () => {
		expect(getSourceLabel('uploads_rss')).toBe('rss');
	});

	it('maps uploads_xml to xml', () => {
		expect(getSourceLabel('uploads_xml')).toBe('xml');
	});

	it('maps uploads_json to json', () => {
		expect(getSourceLabel('uploads_json')).toBe('json');
	});

	it('defaults to rss for undefined', () => {
		expect(getSourceLabel(undefined)).toBe('rss');
	});

	it('defaults to rss for unknown source', () => {
		expect(getSourceLabel('unknown_source')).toBe('rss');
	});
});

// ─── getPostingInfoMessage ────────────────────────────────────────────────────
describe('getPostingInfoMessage', () => {
	const baseScheduler = {
		id: 'sch-1',
		name: 'Test Scheduler',
		rssUrl: '',
		status: true,
		handles: [],
		importFrequency: 'daily' as ImportFrequency,
		importDay: 0,
		importTime: '10:00 AM',
		importTimeZone: 'UTC',
		postingType: 'draft' as PostingType,
		postFrequency: 'postDaily' as PostFrequency,
		postTime: '02:00 PM',
		postDay: 0,
	};

	it('returns null when schedulers array is empty', () => {
		expect(
			getPostingInfoMessage({
				postingType: 'draft',
				importFrequency: 'daily',
				values: { schedulers: [] },
			}),
		).toBeNull();
	});

	it('returns null when values is undefined', () => {
		expect(
			getPostingInfoMessage({
				postingType: 'draft',
				importFrequency: 'daily',
			}),
		).toBeNull();
	});

	it('returns daily draft message with correct content', () => {
		const result = getPostingInfoMessage({
			postingType: 'draft',
			importFrequency: 'daily',
			values: { schedulers: [baseScheduler] },
		});
		expect(result).toContain('daily');
		expect(result).toContain('10:00 AM');
		expect(result).toContain('Activity Dashboard');
	});

	it('returns daily auto_publish message mentioning "published automatically"', () => {
		const result = getPostingInfoMessage({
			postingType: 'auto_publish',
			importFrequency: 'daily',
			values: { schedulers: [baseScheduler] },
		});
		expect(result).toContain('published automatically');
	});

	it('returns hourly draft message with interval info', () => {
		const hourlyScheduler = {
			...baseScheduler,
			importFrequency: 'hourly' as ImportFrequency,
			importDay: 1,
		};
		const result = getPostingInfoMessage({
			postingType: 'draft',
			importFrequency: 'hourly',
			values: { schedulers: [hourlyScheduler] },
		});
		expect(result).toContain('every');
		expect(result).toContain('Activity Dashboard');
	});

	it('returns scheduled daily-daily message', () => {
		const result = getPostingInfoMessage({
			postingType: 'scheduled',
			importFrequency: 'daily',
			postFrequency: 'postDaily',
			values: { schedulers: [baseScheduler] },
		});
		expect(result).toContain('fetched daily');
		expect(result).toContain('posted daily');
		expect(result).toContain('destinations');
	});

	it('returns scheduled weekly-monthly message', () => {
		const weeklyScheduler = {
			...baseScheduler,
			importFrequency: 'weekly' as ImportFrequency,
			importDay: 0,
			postDay: 1,
		};
		const result = getPostingInfoMessage({
			postingType: 'scheduled',
			importFrequency: 'weekly',
			postFrequency: 'postMonthly',
			values: { schedulers: [weeklyScheduler] },
		});
		expect(result).toContain('fetched every');
		expect(result).toContain('every month');
	});

	it('returns null for unsupported importFrequency/postFrequency combination', () => {
		const result = getPostingInfoMessage({
			postingType: 'scheduled',
			importFrequency: 'hourly',
			postFrequency: 'postDaily',
			values: { schedulers: [baseScheduler] },
		});
		expect(result).toBeNull();
	});
});
