import { describe, expect, it, vi, beforeEach } from 'vitest';
import { uploadCSVFile, hasEmptyLinks, hasFormikErrors } from '../utils';

// ─── Dependency mocks ─────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	signedUrlAPI: vi.fn(),
}));

import showNotification from '@components/extras/showNotification';
import { signedUrlAPI } from '@lib/api/onbordingstep';

const mockSignedUrlAPI = signedUrlAPI as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('hasEmptyLinks', () => {
	it('returns false when all links are non-empty', () => {
		expect(hasEmptyLinks(['https://example.com', 'https://test.com'])).toBe(false);
	});

	it('returns true when at least one link is empty string', () => {
		expect(hasEmptyLinks(['https://example.com', ''])).toBe(true);
	});

	it('returns true when at least one link is whitespace only', () => {
		expect(hasEmptyLinks(['https://example.com', '   '])).toBe(true);
	});

	it('returns false for empty array', () => {
		expect(hasEmptyLinks([])).toBe(false);
	});

	it('returns true when all links are empty', () => {
		expect(hasEmptyLinks(['', '', ''])).toBe(true);
	});
});

describe('hasFormikErrors', () => {
	it('returns false when errors.links is not an array', () => {
		expect(hasFormikErrors({ links: 'some error' })).toBe(false);
		expect(hasFormikErrors({})).toBe(false);
		expect(hasFormikErrors(null)).toBe(false);
	});

	it('returns false when errors.links is an array of all falsy values', () => {
		expect(hasFormikErrors({ links: [undefined, null, ''] })).toBe(false);
	});

	it('returns true when errors.links has at least one truthy error', () => {
		expect(hasFormikErrors({ links: [undefined, 'This URL is invalid'] })).toBe(true);
	});

	it('returns true when all entries are error strings', () => {
		expect(hasFormikErrors({ links: ['Required', 'Invalid URL'] })).toBe(true);
	});

	it('returns false when errors.links is an empty array', () => {
		expect(hasFormikErrors({ links: [] })).toBe(false);
	});
});

describe('uploadCSVFile', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
	});

	it('returns filename with timestamp on successful upload', async () => {
		mockSignedUrlAPI.mockResolvedValue({ code: 200 });

		const file = new File(['data'], 'links.csv', { type: 'text/csv' });
		const result = await uploadCSVFile(file, 'linkouts_links');

		expect(result).toBe('links_1700000000000.csv');
		expect(mockSignedUrlAPI).toHaveBeenCalledWith(
			'uploads/brands/linkouts_links/links_1700000000000.csv',
			file,
		);
	});

	it('throws and shows notification when upload fails (non-200 code)', async () => {
		mockSignedUrlAPI.mockResolvedValue({ code: 400 });

		const file = new File(['data'], 'links.csv', { type: 'text/csv' });

		await expect(uploadCSVFile(file, 'linkouts_links')).rejects.toThrow('CSV upload failed');
		expect(mockShowNotification).toHaveBeenCalledWith(
			'Error',
			'CSV upload failed. Please try again.',
		);
	});

	it('throws and shows notification when upload returns null response', async () => {
		mockSignedUrlAPI.mockResolvedValue(null);

		const file = new File(['data'], 'export.csv', { type: 'text/csv' });

		await expect(uploadCSVFile(file, 'blocked_linkouts_links')).rejects.toThrow(
			'CSV upload failed',
		);
		expect(mockShowNotification).toHaveBeenCalledWith(
			'Error',
			'CSV upload failed. Please try again.',
		);
	});

	it('constructs filename correctly for files with dots in the base name', async () => {
		mockSignedUrlAPI.mockResolvedValue({ code: 200 });

		const file = new File(['data'], 'my.links.list.csv', { type: 'text/csv' });
		const result = await uploadCSVFile(file, 'linkouts_links');

		expect(result).toBe('my.links.list_1700000000000.csv');
	});
});
