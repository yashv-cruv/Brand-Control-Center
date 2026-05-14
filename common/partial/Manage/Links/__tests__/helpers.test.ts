import { describe, expect, it } from 'vitest';
import { identifyVariant } from '../helpers';

// ─── Data Builders ────────────────────────────────────────────────────────────
const makeItem = (overrides: Partial<any> = {}): any => ({
	id: 'list-1',
	name: 'My Custom List',
	is_default: false,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('identifyVariant', () => {
	it('returns "custom" when item is null/falsy', () => {
		expect(identifyVariant(null as any)).toBe('custom');
		expect(identifyVariant(undefined as any)).toBe('custom');
	});

	it('returns "blocked" for the Global Block List', () => {
		const item = makeItem({ is_default: true, name: 'Global Block List' });
		expect(identifyVariant(item)).toBe('blocked');
	});

	it('returns "blocked-domains" for the Blocked Domains list', () => {
		const item = makeItem({ is_default: true, name: 'Blocked Domains' });
		expect(identifyVariant(item)).toBe('blocked-domains');
	});

	it('returns "all" for any other default list', () => {
		const item = makeItem({ is_default: true, name: 'All Links' });
		expect(identifyVariant(item)).toBe('all');
	});

	it('returns "custom" for a non-default list', () => {
		const item = makeItem({ is_default: false, name: 'My Custom List' });
		expect(identifyVariant(item)).toBe('custom');
	});

	it('returns "custom" for a non-default list regardless of name', () => {
		const item = makeItem({ is_default: false, name: 'Global Block List' });
		expect(identifyVariant(item)).toBe('custom');
	});
});
