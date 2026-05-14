import { describe, it, expect } from 'vitest';

import { videoFields } from '../data';

// ─── videoFields ──────────────────────────────────────────────────────────────
describe('videoFields', () => {
	it('exports an array of 7 fields', () => {
		expect(videoFields).toHaveLength(7);
	});

	it('every entry has field, required, type, and description properties', () => {
		videoFields.forEach((f) => {
			expect(f).toHaveProperty('field');
			expect(f).toHaveProperty('required');
			expect(f).toHaveProperty('type');
			expect(f).toHaveProperty('description');
		});
	});

	it('marks id, video_url, and duration as required', () => {
		const requiredFields = videoFields.filter((f) => f.required).map((f) => f.field);
		expect(requiredFields).toContain('id');
		expect(requiredFields).toContain('video_url');
		expect(requiredFields).toContain('duration');
	});

	it('marks title, description, thumbnail, and published_at as optional', () => {
		const optionalFields = videoFields.filter((f) => !f.required).map((f) => f.field);
		expect(optionalFields).toContain('title');
		expect(optionalFields).toContain('description');
		expect(optionalFields).toContain('thumbnail');
		expect(optionalFields).toContain('published_at');
	});

	it('has exactly 3 required fields', () => {
		expect(videoFields.filter((f) => f.required)).toHaveLength(3);
	});

	it('has exactly 4 optional fields', () => {
		expect(videoFields.filter((f) => !f.required)).toHaveLength(4);
	});

	it('duration field has type Number', () => {
		const durationField = videoFields.find((f) => f.field === 'duration');
		expect(durationField?.type).toBe('Number');
	});

	it('all non-duration fields have type String', () => {
		videoFields
			.filter((f) => f.field !== 'duration')
			.forEach((f) => expect(f.type).toBe('String'));
	});

	it('id field description mentions deduplication', () => {
		const idField = videoFields.find((f) => f.field === 'id');
		expect(idField?.description.toLowerCase()).toContain('deduplication');
	});

	it('video_url field description mentions deduplication', () => {
		const videoUrlField = videoFields.find((f) => f.field === 'video_url');
		expect(videoUrlField?.description.toLowerCase()).toContain('deduplication');
	});

	it('duration field description mentions 300s limit', () => {
		const durationField = videoFields.find((f) => f.field === 'duration');
		expect(durationField?.description).toContain('300s');
	});

	it('all descriptions are non-empty strings', () => {
		videoFields.forEach((f) => {
			expect(typeof f.description).toBe('string');
			expect(f.description.length).toBeGreaterThan(0);
		});
	});

	it('field names are all unique', () => {
		const fieldNames = videoFields.map((f) => f.field);
		expect(new Set(fieldNames).size).toBe(fieldNames.length);
	});

	it('contains the expected field names in order', () => {
		const fieldNames = videoFields.map((f) => f.field);
		expect(fieldNames).toEqual([
			'id',
			'title',
			'video_url',
			'duration',
			'description',
			'thumbnail',
			'published_at',
		]);
	});
});
