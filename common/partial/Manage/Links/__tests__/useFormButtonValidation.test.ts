import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useFormButtonValidation } from '../hooks/useFormButtonValidation';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeFormik = (overrides: Partial<any> = {}): any => ({
	values: {
		importSource: 'url',
		links: ['https://example.com'],
		csvFile: null,
		name: 'My List',
		communities: [],
		groups: [],
	},
	errors: {},
	isSubmitting: false,
	isValid: true,
	dirty: true,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('useFormButtonValidation', () => {
	describe('hasEmptyLinks', () => {
		it('is false when all links have content', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['https://a.com'] },
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasEmptyLinks).toBe(false);
		});

		it('is true when any link is empty string', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['https://a.com', ''] },
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasEmptyLinks).toBe(true);
		});

		it('is false when importSource is csv (empty links ignored)', () => {
			const formik = makeFormik({ values: { importSource: 'csv', links: [''] } });
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasEmptyLinks).toBe(false);
		});
	});

	describe('hasFormikErrors', () => {
		it('is false when there are no link errors', () => {
			const formik = makeFormik({ errors: {} });
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasFormikErrors).toBe(false);
		});

		it('is true when links errors array has a truthy entry', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['bad-url'] },
				errors: { links: ['This URL seems incomplete or incorrect'] },
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasFormikErrors).toBe(true);
		});

		it('is false when importSource is csv even with link errors', () => {
			const formik = makeFormik({
				values: { importSource: 'csv', links: [] },
				errors: { links: ['error'] },
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.hasFormikErrors).toBe(false);
		});
	});

	describe('isButtonDisabled — create mode', () => {
		it('is enabled when URL mode is valid, no empty links, no errors', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['https://example.com'] },
				errors: {},
				dirty: true,
				isSubmitting: false,
				isValid: true,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.isButtonDisabled).toBe(false);
		});

		it('is disabled when form is not dirty', () => {
			const formik = makeFormik({ dirty: false });
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});

		it('is disabled when form is submitting', () => {
			const formik = makeFormik({ isSubmitting: true });
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});

		it('is disabled when importSource is csv but no file is selected', () => {
			const formik = makeFormik({
				values: { importSource: 'csv', links: [], csvFile: null },
				dirty: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});

		it('is enabled when importSource is csv and file is selected', () => {
			const file = new File(['data'], 'links.csv');
			const formik = makeFormik({
				values: { importSource: 'csv', links: [], csvFile: file },
				dirty: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true }),
			);
			expect(result.current.isButtonDisabled).toBe(false);
		});

		it('is disabled in URL mode when isValidURL is false (non-blocked variant)', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['https://example.com'] },
				errors: {},
				dirty: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: false }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});

		it('is enabled in URL mode for blocked variant even when isValidURL is false', () => {
			const formik = makeFormik({
				values: { importSource: 'url', links: ['https://example.com'] },
				errors: {},
				dirty: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: false, variant: 'blocked' }),
			);
			expect(result.current.isButtonDisabled).toBe(false);
		});
	});

	describe('isButtonDisabled — edit mode', () => {
		const initialValues = {
			name: 'Original Name',
			communities: [],
			groups: [],
		};

		it('is disabled when no field has changed', () => {
			const formik = makeFormik({
				values: {
					...makeFormik().values,
					name: 'Original Name',
					communities: [],
					groups: [],
				},
				isValid: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true, mode: 'edit', initialValues }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});

		it('is enabled when name is changed', () => {
			const formik = makeFormik({
				values: { ...makeFormik().values, name: 'New Name', communities: [], groups: [] },
				isValid: true,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true, mode: 'edit', initialValues }),
			);
			expect(result.current.isButtonDisabled).toBe(false);
		});

		it('is disabled when form is invalid in edit mode', () => {
			const formik = makeFormik({
				values: { ...makeFormik().values, name: 'New Name', communities: [], groups: [] },
				isValid: false,
				isSubmitting: false,
			});
			const { result } = renderHook(() =>
				useFormButtonValidation({ formik, isValidURL: true, mode: 'edit', initialValues }),
			);
			expect(result.current.isButtonDisabled).toBe(true);
		});
	});
});
