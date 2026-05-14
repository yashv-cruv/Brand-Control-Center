import { describe, expect, it, vi } from 'vitest';
import { createLinksValidationSchema, getLinksConditionalValidation } from '../validation';

// ─── Regex mock ───────────────────────────────────────────────────────────────
vi.mock('@lib/regex', () => ({
	__esModule: true,
	flexibleUrlRegex: /^https?:\/\/.+/,
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('createLinksValidationSchema', () => {
	it('passes for an array of valid URLs', async () => {
		const schema = createLinksValidationSchema();
		await expect(
			schema.validate(['https://example.com', 'http://test.org']),
		).resolves.toBeDefined();
	});

	it('rejects an empty string entry', async () => {
		const schema = createLinksValidationSchema();
		await expect(schema.validate([''])).rejects.toThrow(
			'This URL seems incomplete or incorrect',
		);
	});

	it('rejects an entry that does not match the URL regex', async () => {
		const schema = createLinksValidationSchema();
		await expect(schema.validate(['not-a-url'])).rejects.toThrow(
			'This URL seems incomplete or incorrect',
		);
	});

	it('rejects a URL that exceeds MAX_URL_LENGTH (2000 chars)', async () => {
		const schema = createLinksValidationSchema();
		const longUrl = 'https://example.com/' + 'a'.repeat(1985);
		await expect(schema.validate([longUrl])).rejects.toThrow('This URL is too long');
	});

	it('accepts a URL exactly at MAX_URL_LENGTH boundary', async () => {
		const schema = createLinksValidationSchema();
		const exactUrl = 'https://example.com/' + 'a'.repeat(1980);
		expect(exactUrl.length).toBeLessThanOrEqual(2000);
		await expect(schema.validate([exactUrl])).resolves.toBeDefined();
	});
});

describe('getLinksConditionalValidation', () => {
	it('validates links when importSource is "url"', async () => {
		const schema = getLinksConditionalValidation();
		const parentSchema = require('yup').object({
			importSource: require('yup').string(),
			links: schema,
		});

		await expect(
			parentSchema.validate({ importSource: 'url', links: ['not-a-url'] }),
		).rejects.toThrow();
	});

	it('skips link validation when importSource is "csv"', async () => {
		const schema = getLinksConditionalValidation();
		const parentSchema = require('yup').object({
			importSource: require('yup').string(),
			links: schema,
		});

		await expect(
			parentSchema.validate({ importSource: 'csv', links: [] }),
		).resolves.toBeDefined();
	});
});
