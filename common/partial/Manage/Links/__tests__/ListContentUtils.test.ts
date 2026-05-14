import { describe, expect, it } from 'vitest';
import { toggleSetItem, toggleSelectAll } from '../ListContent/utils';

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('toggleSetItem', () => {
	it('adds an item that is not in the set', () => {
		const set = new Set(['a', 'b']);
		const result = toggleSetItem(set, 'c');
		expect(result.has('c')).toBe(true);
		expect(result.size).toBe(3);
	});

	it('removes an item that is already in the set', () => {
		const set = new Set(['a', 'b', 'c']);
		const result = toggleSetItem(set, 'b');
		expect(result.has('b')).toBe(false);
		expect(result.size).toBe(2);
	});

	it('does not mutate the original set', () => {
		const set = new Set(['a', 'b']);
		toggleSetItem(set, 'c');
		expect(set.size).toBe(2);
	});

	it('works with an empty set', () => {
		const set = new Set<string>();
		const result = toggleSetItem(set, 'x');
		expect(result.has('x')).toBe(true);
	});

	it('works with number type', () => {
		const set = new Set([1, 2, 3]);
		const result = toggleSetItem(set, 2);
		expect(result.has(2)).toBe(false);
		expect(result.size).toBe(2);
	});
});

describe('toggleSelectAll', () => {
	it('selects all items when current set is empty', () => {
		const items = ['a', 'b', 'c'];
		const current = new Set<string>();
		const result = toggleSelectAll(items, current);
		expect(result.size).toBe(3);
		items.forEach((item) => expect(result.has(item)).toBe(true));
	});

	it('selects all items when current set is partially populated', () => {
		const items = ['a', 'b', 'c'];
		const current = new Set(['a']);
		const result = toggleSelectAll(items, current);
		expect(result.size).toBe(3);
	});

	it('clears all items when current set already has all items selected', () => {
		const items = ['a', 'b', 'c'];
		const current = new Set(['a', 'b', 'c']);
		const result = toggleSelectAll(items, current);
		expect(result.size).toBe(0);
	});

	it('returns empty set for empty items array', () => {
		const result = toggleSelectAll([], new Set());
		expect(result.size).toBe(0);
	});

	it('does not mutate the original set', () => {
		const items = ['a', 'b'];
		const current = new Set<string>();
		toggleSelectAll(items, current);
		expect(current.size).toBe(0);
	});
});
