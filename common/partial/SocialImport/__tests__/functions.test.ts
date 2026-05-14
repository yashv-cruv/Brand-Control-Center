import { describe, it, expect, vi } from 'vitest';

// Mock QueryParameter to avoid pulling in the full React component tree
vi.mock('../QueryParameter', () => ({
	initialQueryParamsValues: {
		is_query_available: false,
		query_params: {
			page: { key: 'page', value: '', max_value: 0 },
			size: { value: '', max_value: 0 },
		},
	},
}));

import {
	transformMyBrandData,
	transformConsumerBrandSocials,
	getCheckedValues,
	getCheckedBrands,
	transformCheckedBrands,
	getCheckedItems,
	formatInitialValues,
} from '../functions';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeSocialEntry = (overrides = {}) => ({
	social_id: 'sid-1',
	handle: 'handle1',
	limit: 10,
	platform: 'youtube',
	status: 'active',
	disabled: false,
	...overrides,
});

const makeBrandSocials = (overrides: any = {}) => ({
	brand: { brand_id: 1, name: 'My Brand', type: 'my' },
	user: {
		user_uuid: 'uuid-1',
		nickname: 'my_brand_handle',
		username: 'my_brand',
		dp: '/dp.png',
	},
	social_data: [makeSocialEntry()],
	...overrides,
});

// ─── transformMyBrandData ────────────────────────────────────────────────────
describe('transformMyBrandData', () => {
	it('returns an array with a single "my brand" entry', () => {
		const result = transformMyBrandData(makeBrandSocials());
		expect(result).toHaveLength(1);
		expect(result[0].kind).toBe('my brand');
	});

	it('maps user.username to value and label', () => {
		const result = transformMyBrandData(makeBrandSocials());
		expect(result[0].value).toBe('my_brand');
		expect(result[0].label).toBe('my_brand');
	});

	it('maps user.nickname to handle', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].handle).toBe('my_brand_handle');
	});

	it('maps user.dp to logo', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].logo).toBe('/dp.png');
	});

	it('maps brand.brand_id to brandId', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].brandId).toBe(1);
	});

	it('sets parent checked to false', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].checked).toBe(false);
	});

	it('maps social_data entries to children', () => {
		const result = transformMyBrandData(makeBrandSocials());
		expect(result[0].children).toHaveLength(1);
	});

	it('maps social_id to child value', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].children[0].value).toBe('sid-1');
	});

	it('maps handle to child label', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].children[0].label).toBe('handle1');
	});

	it('sets child.editable to true when social.disabled is false', () => {
		expect(transformMyBrandData(makeBrandSocials())[0].children[0].editable).toBe(true);
	});

	it('sets child.checked to true and editable to false when social.disabled is true', () => {
		const data = makeBrandSocials({
			social_data: [makeSocialEntry({ disabled: true })],
		});
		const child = transformMyBrandData(data)[0].children[0];
		expect(child.checked).toBe(true);
		expect(child.editable).toBe(false);
	});

	it('propagates error field to child', () => {
		const data = makeBrandSocials({
			social_data: [makeSocialEntry({ error: 'fetch failed' })],
		});
		expect(transformMyBrandData(data)[0].children[0].error).toBe('fetch failed');
	});

	it('sets brandName and brandHandle on each child', () => {
		const child = transformMyBrandData(makeBrandSocials())[0].children[0];
		expect(child.brandName).toBe('my_brand');
		expect(child.brandHandle).toBe('my_brand_handle');
	});

	it('handles multiple social_data entries', () => {
		const data = makeBrandSocials({
			social_data: [
				makeSocialEntry({ social_id: 'sid-1', handle: 'h1' }),
				makeSocialEntry({ social_id: 'sid-2', handle: 'h2', platform: 'instagram' }),
			],
		});
		expect(transformMyBrandData(data)[0].children).toHaveLength(2);
	});

	it('handles empty social_data', () => {
		const data = makeBrandSocials({ social_data: [] });
		expect(transformMyBrandData(data)[0].children).toHaveLength(0);
	});
});

// ─── transformConsumerBrandSocials ───────────────────────────────────────────
describe('transformConsumerBrandSocials', () => {
	it('returns empty array for empty input', () => {
		expect(transformConsumerBrandSocials([])).toEqual([]);
	});

	it('maps each BrandSocials entry to a TransformedBrandData', () => {
		const data = [
			makeBrandSocials(),
			makeBrandSocials({
				brand: { brand_id: 2, name: 'Brand 2', type: 'consumer' },
				user: {
					user_uuid: 'uuid-2',
					nickname: 'handle2',
					username: 'brand2',
					dp: '/dp2.png',
				},
			}),
		];
		expect(transformConsumerBrandSocials(data)).toHaveLength(2);
	});

	it('sets kind to "consumer brand"', () => {
		const result = transformConsumerBrandSocials([makeBrandSocials()]);
		expect(result[0].kind).toBe('consumer brand');
	});

	it('maps user.username to value and label', () => {
		const result = transformConsumerBrandSocials([makeBrandSocials()]);
		expect(result[0].value).toBe('my_brand');
		expect(result[0].label).toBe('my_brand');
	});

	it('maps brand.brand_id to brandId', () => {
		expect(transformConsumerBrandSocials([makeBrandSocials()])[0].brandId).toBe(1);
	});

	it('maps social_data to children with correct fields', () => {
		const result = transformConsumerBrandSocials([makeBrandSocials()]);
		const child = result[0].children[0];
		expect(child.value).toBe('sid-1');
		expect(child.label).toBe('handle1');
		expect(child.editable).toBe(true);
	});

	it('sets child.checked from social.disabled', () => {
		const data = makeBrandSocials({
			social_data: [makeSocialEntry({ disabled: true })],
		});
		expect(transformConsumerBrandSocials([data])[0].children[0].checked).toBe(true);
	});

	it('sets parent checked to false', () => {
		expect(transformConsumerBrandSocials([makeBrandSocials()])[0].checked).toBe(false);
	});
});

// ─── getCheckedValues ────────────────────────────────────────────────────────
describe('getCheckedValues', () => {
	it('returns values of checked and editable children', () => {
		const brands = [
			{
				children: [
					{ value: 'v1', checked: true, editable: true },
					{ value: 'v2', checked: false, editable: true },
				],
			},
		];
		expect(getCheckedValues(brands)).toEqual(['v1']);
	});

	it('excludes checked but non-editable children', () => {
		const brands = [
			{
				children: [
					{ value: 'v1', checked: true, editable: false },
					{ value: 'v2', checked: true, editable: true },
				],
			},
		];
		const result = getCheckedValues(brands);
		expect(result).not.toContain('v1');
		expect(result).toContain('v2');
	});

	it('returns empty array when no children are checked', () => {
		const brands = [{ children: [{ value: 'v1', checked: false, editable: true }] }];
		expect(getCheckedValues(brands)).toEqual([]);
	});

	it('aggregates checked values across multiple brands', () => {
		const brands = [
			{ children: [{ value: 'v1', checked: true, editable: true }] },
			{ children: [{ value: 'v2', checked: true, editable: true }] },
		];
		expect(getCheckedValues(brands)).toEqual(['v1', 'v2']);
	});

	it('returns empty array for empty brands array', () => {
		expect(getCheckedValues([])).toEqual([]);
	});

	it('handles brands with empty children array', () => {
		expect(getCheckedValues([{ children: [] }])).toEqual([]);
	});
});

// ─── getCheckedBrands ────────────────────────────────────────────────────────
describe('getCheckedBrands', () => {
	it('returns full child objects that are checked and editable', () => {
		const brands = [
			{
				children: [
					{ value: 'v1', checked: true, editable: true, platform: 'youtube' },
					{ value: 'v2', checked: false, editable: true, platform: 'instagram' },
				],
			},
		];
		const result = getCheckedBrands(brands);
		expect(result).toHaveLength(1);
		expect(result[0].value).toBe('v1');
	});

	it('excludes non-editable checked items', () => {
		const brands = [{ children: [{ value: 'v1', checked: true, editable: false }] }];
		expect(getCheckedBrands(brands)).toHaveLength(0);
	});

	it('returns empty array for empty brands', () => {
		expect(getCheckedBrands([])).toEqual([]);
	});

	it('aggregates results across multiple brands', () => {
		const brands = [
			{ children: [{ value: 'v1', checked: true, editable: true }] },
			{ children: [{ value: 'v2', checked: true, editable: true }] },
		];
		expect(getCheckedBrands(brands)).toHaveLength(2);
	});
});

// ─── transformCheckedBrands ──────────────────────────────────────────────────
describe('transformCheckedBrands', () => {
	it('maps checked brands to the API payload format', () => {
		const checkedBrands = [
			{ platform: 'youtube', brandName: 'My Brand', brandHandle: 'my_handle' },
		];
		expect(transformCheckedBrands(checkedBrands)).toEqual([
			{ social_media_handle: 'youtube', brand_name: 'My Brand', brand_handle: 'my_handle' },
		]);
	});

	it('returns empty array for empty input', () => {
		expect(transformCheckedBrands([])).toEqual([]);
	});

	it('maps multiple checked brands correctly', () => {
		const checkedBrands = [
			{ platform: 'youtube', brandName: 'Brand A', brandHandle: 'handle_a' },
			{ platform: 'instagram', brandName: 'Brand B', brandHandle: 'handle_b' },
		];
		const result = transformCheckedBrands(checkedBrands);
		expect(result).toHaveLength(2);
		expect(result[0].social_media_handle).toBe('youtube');
		expect(result[1].social_media_handle).toBe('instagram');
	});

	it('uses platform as social_media_handle', () => {
		const result = transformCheckedBrands([
			{ platform: 'tiktok', brandName: 'Brand', brandHandle: 'h' },
		]);
		expect(result[0].social_media_handle).toBe('tiktok');
	});
});

// ─── getCheckedItems ─────────────────────────────────────────────────────────
describe('getCheckedItems', () => {
	it('returns checked and editable child objects', () => {
		const brands = [
			{
				children: [
					{ value: 'v1', checked: true, editable: true },
					{ value: 'v2', checked: false, editable: true },
				],
			},
		];
		const result = getCheckedItems(brands);
		expect(result).toHaveLength(1);
		expect(result[0].value).toBe('v1');
	});

	it('excludes non-editable checked items', () => {
		const brands = [{ children: [{ value: 'v1', checked: true, editable: false }] }];
		expect(getCheckedItems(brands)).toHaveLength(0);
	});

	it('returns empty array for empty brands', () => {
		expect(getCheckedItems([])).toEqual([]);
	});

	it('produces the same result as getCheckedBrands for identical input', () => {
		const brands = [{ children: [{ value: 'v1', checked: true, editable: true }] }];
		expect(getCheckedItems(brands)).toEqual(getCheckedBrands(brands));
	});
});

// ─── formatInitialValues ─────────────────────────────────────────────────────
describe('formatInitialValues', () => {
	const defaultResult = {
		is_query_available: false,
		query_params: {
			page: { key: 'page', value: '', max_value: 0 },
			size: { value: '', max_value: 0 },
		},
	};

	it('returns initialQueryParamsValues when data has no query_params', () => {
		expect(formatInitialValues({})).toEqual(defaultResult);
	});

	it('returns initialQueryParamsValues when data is null/undefined', () => {
		expect(formatInitialValues(null)).toEqual(defaultResult);
		expect(formatInitialValues(undefined)).toEqual(defaultResult);
	});

	it('uses "page" key when query_params has page but no offset', () => {
		const data = {
			is_query_available: true,
			query_params: {
				page: { value: '1', max_value: 100 },
				size: { value: '10', max_value: 50 },
			},
		};
		expect(formatInitialValues(data).query_params.page.key).toBe('page');
	});

	it('uses "offset" key and reads offset values when query_params has offset', () => {
		const data = {
			is_query_available: true,
			query_params: {
				offset: { value: '0', max_value: 200 },
				size: { value: '10', max_value: 50 },
			},
		};
		const result = formatInitialValues(data);
		expect(result.query_params.page.key).toBe('offset');
		expect(result.query_params.page.value).toBe('0');
		expect(result.query_params.page.max_value).toBe(200);
	});

	it('reads is_query_available from data', () => {
		const data = {
			is_query_available: true,
			query_params: {
				page: { value: '1', max_value: 10 },
				size: { value: '5', max_value: 20 },
			},
		};
		expect(formatInitialValues(data).is_query_available).toBe(true);
	});

	it('defaults is_query_available to false when absent', () => {
		const data = {
			query_params: {
				page: { value: '1', max_value: 10 },
				size: { value: '5', max_value: 20 },
			},
		};
		expect(formatInitialValues(data).is_query_available).toBe(false);
	});

	it('maps size value and max_value from query_params', () => {
		const data = {
			is_query_available: false,
			query_params: {
				page: { value: '1', max_value: 10 },
				size: { value: '25', max_value: 100 },
			},
		};
		const result = formatInitialValues(data);
		expect(result.query_params.size.value).toBe('25');
		expect(result.query_params.size.max_value).toBe(100);
	});

	it('defaults size fields to empty string and 0 when absent', () => {
		const data = {
			is_query_available: false,
			query_params: {
				page: { value: '1', max_value: 10 },
			},
		};
		const result = formatInitialValues(data);
		expect(result.query_params.size.value).toBe('');
		expect(result.query_params.size.max_value).toBe(0);
	});

	it('defaults page value and max_value to empty string and 0 when absent', () => {
		const data = {
			is_query_available: false,
			query_params: {
				page: {},
				size: {},
			},
		};
		const result = formatInitialValues(data);
		expect(result.query_params.page.value).toBe('');
		expect(result.query_params.page.max_value).toBe(0);
	});

	it('correctly reads page value and max_value', () => {
		const data = {
			is_query_available: false,
			query_params: {
				page: { value: 'cursor_abc', max_value: 500 },
				size: { value: '20', max_value: 100 },
			},
		};
		const result = formatInitialValues(data);
		expect(result.query_params.page.value).toBe('cursor_abc');
		expect(result.query_params.page.max_value).toBe(500);
	});
});
