import { describe, expect, it } from 'vitest';

import { isFilterApplied, getFilterStatusForEvent } from '../helpers';

const makeFilterConfig = (overrides: Record<string, any> = {}) => ({
	communityId: null,
	page: 0,
	limit: 1000,
	importSource: null,
	appFilter: 'all',
	statusFilter: 'pending',
	fromDate: undefined,
	toDate: undefined,
	keyword: '',
	task_id: '',
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ImportVideos helpers', () => {
	// ─── isFilterApplied ──────────────────────────────────────────────────────
	describe('isFilterApplied', () => {
		it('returns false when all filter fields are empty or null', () => {
			expect(isFilterApplied(makeFilterConfig() as any)).toBe(false);
		});

		it('returns false when importSource is null', () => {
			expect(isFilterApplied(makeFilterConfig({ importSource: null }) as any)).toBe(false);
		});

		it('returns false when importSource is an empty array', () => {
			expect(isFilterApplied(makeFilterConfig({ importSource: [] }) as any)).toBe(false);
		});

		it('returns false when keyword is an empty string', () => {
			expect(isFilterApplied(makeFilterConfig({ keyword: '' }) as any)).toBe(false);
		});

		it('returns false when fromDate and toDate are both undefined', () => {
			expect(
				isFilterApplied(
					makeFilterConfig({ fromDate: undefined, toDate: undefined }) as any,
				),
			).toBe(false);
		});

		it('returns true when importSource has a string value', () => {
			expect(isFilterApplied(makeFilterConfig({ importSource: 'uploads' }) as any)).toBe(
				true,
			);
		});

		it('returns true when importSource is a non-empty array', () => {
			expect(isFilterApplied(makeFilterConfig({ importSource: ['uploads'] }) as any)).toBe(
				true,
			);
		});

		it('returns true when fromDate is set', () => {
			expect(
				isFilterApplied(makeFilterConfig({ fromDate: new Date('2024-01-01') }) as any),
			).toBe(true);
		});

		it('returns true when toDate is set', () => {
			expect(
				isFilterApplied(makeFilterConfig({ toDate: new Date('2024-01-31') }) as any),
			).toBe(true);
		});

		it('returns true when keyword is a non-empty string', () => {
			expect(isFilterApplied(makeFilterConfig({ keyword: 'search term' }) as any)).toBe(true);
		});

		it('returns true when multiple filters are active simultaneously', () => {
			expect(
				isFilterApplied(
					makeFilterConfig({ importSource: 'uploads', keyword: 'test' }) as any,
				),
			).toBe(true);
		});

		it('returns true when only fromDate is set and other fields are empty', () => {
			expect(
				isFilterApplied(
					makeFilterConfig({
						fromDate: new Date('2024-01-01'),
						importSource: null,
						keyword: '',
					}) as any,
				),
			).toBe(true);
		});
	});

	// ─── getFilterStatusForEvent ──────────────────────────────────────────────
	describe('getFilterStatusForEvent', () => {
		it('returns "Awaiting to post" for pending without isScheduled flag', () => {
			expect(getFilterStatusForEvent('pending')).toBe('Awaiting to post');
		});

		it('returns "Awaiting to post" for pending with isScheduled=false', () => {
			expect(getFilterStatusForEvent('pending', false)).toBe('Awaiting to post');
		});

		it('returns "Scheduled to post" for pending with isScheduled=true', () => {
			expect(getFilterStatusForEvent('pending', true)).toBe('Scheduled to post');
		});

		it('returns "Processing" for processing status', () => {
			expect(getFilterStatusForEvent('processing')).toBe('Processing');
		});

		it('returns "Scheduled to post" for scheduled status', () => {
			expect(getFilterStatusForEvent('scheduled')).toBe('Scheduled to post');
		});

		it('returns "Approved" for approved status', () => {
			expect(getFilterStatusForEvent('approved')).toBe('Approved');
		});

		it('returns "Rejected" for rejected status', () => {
			expect(getFilterStatusForEvent('rejected')).toBe('Rejected');
		});

		it('returns null for an unknown status string', () => {
			expect(getFilterStatusForEvent('unknown_status')).toBeNull();
		});

		it('returns null for an empty string status', () => {
			expect(getFilterStatusForEvent('')).toBeNull();
		});

		it('processing status ignores isScheduled flag', () => {
			expect(getFilterStatusForEvent('processing', true)).toBe('Processing');
		});

		it('approved status ignores isScheduled flag', () => {
			expect(getFilterStatusForEvent('approved', true)).toBe('Approved');
		});
	});
});
