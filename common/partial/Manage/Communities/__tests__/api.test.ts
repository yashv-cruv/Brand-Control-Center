import { describe, expect, it, vi, beforeEach } from 'vitest';
import { waitFor } from '@testing-library/react';
import { validateCommunityHandleAPI } from '@lib/api/community';
import { debouncedHandleValidate } from '../api';

// ─── Debounce bypass ──────────────────────────────────────────────────────────
vi.mock('@helpers/helpers', () => ({
	__esModule: true,
	debounce: (fn: (...args: any[]) => any) => fn,
}));

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	validateCommunityHandleAPI: vi.fn(),
}));

const mockValidateCommunityHandleAPI = validateCommunityHandleAPI as ReturnType<typeof vi.fn>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeFormik = (overrides: Partial<any> = {}) => ({
	setFieldError: vi.fn(),
	setFieldTouched: vi.fn(),
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('debouncedHandleValidate', () => {
	const mockSetIsValidating = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Early exits ──────────────────────────────────────────────────────────
	describe('Early exit cases', () => {
		it('sets isValidating(false) and returns early when val is empty string', () => {
			const formik = makeFormik();
			debouncedHandleValidate({ val: '', formik, setIsValidating: mockSetIsValidating });
			expect(mockSetIsValidating).toHaveBeenCalledWith(false);
			expect(mockValidateCommunityHandleAPI).not.toHaveBeenCalled();
		});

		it('sets isValidating(false) and returns early when val is only whitespace', () => {
			const formik = makeFormik();
			debouncedHandleValidate({ val: '  ', formik, setIsValidating: mockSetIsValidating });
			expect(mockSetIsValidating).toHaveBeenCalledWith(false);
			expect(mockValidateCommunityHandleAPI).not.toHaveBeenCalled();
		});

		it('sets isValidating(false) and returns early when val has fewer than 3 chars', () => {
			const formik = makeFormik();
			debouncedHandleValidate({ val: 'ab', formik, setIsValidating: mockSetIsValidating });
			expect(mockSetIsValidating).toHaveBeenCalledWith(false);
			expect(mockValidateCommunityHandleAPI).not.toHaveBeenCalled();
		});

		it('does not call validateCommunityHandleAPI for 2-char val', () => {
			const formik = makeFormik();
			debouncedHandleValidate({ val: 'ab', formik, setIsValidating: mockSetIsValidating });
			expect(mockValidateCommunityHandleAPI).not.toHaveBeenCalled();
		});
	});

	// ─── Validation call ──────────────────────────────────────────────────────
	describe('Validation call', () => {
		it('sets isValidating(true) and calls validateCommunityHandleAPI for val >= 3 chars', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: true } });

			debouncedHandleValidate({ val: 'abc', formik, setIsValidating: mockSetIsValidating });

			expect(mockSetIsValidating).toHaveBeenCalledWith(true);
			expect(mockValidateCommunityHandleAPI).toHaveBeenCalledWith('abc');
		});

		it('calls validateCommunityHandleAPI with the provided handle value', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: true } });

			debouncedHandleValidate({
				val: 'my-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			expect(mockValidateCommunityHandleAPI).toHaveBeenCalledWith('my-handle');
		});
	});

	// ─── Valid handle response ────────────────────────────────────────────────
	describe('Valid handle (is_valid=true)', () => {
		it('clears field error when handle is available', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: true } });

			debouncedHandleValidate({
				val: 'available-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldError).toHaveBeenCalledWith('handle', undefined);
			});
		});

		it('marks handle field as touched when handle is available', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: true } });

			debouncedHandleValidate({
				val: 'available-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldTouched).toHaveBeenCalledWith('handle', true);
			});
		});

		it('sets isValidating(false) after successful valid response', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: true } });

			debouncedHandleValidate({
				val: 'available-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(mockSetIsValidating).toHaveBeenLastCalledWith(false);
			});
		});
	});

	// ─── Invalid handle response ──────────────────────────────────────────────
	describe('Taken handle (is_valid=false)', () => {
		it('sets unavailable error when handle is taken', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: false } });

			debouncedHandleValidate({
				val: 'taken-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldError).toHaveBeenCalledWith(
					'handle',
					"This handle isn't available. Choose a different handle",
				);
			});
		});

		it('marks handle as touched when handle is taken', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: false } });

			debouncedHandleValidate({
				val: 'taken-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldTouched).toHaveBeenCalledWith('handle', true);
			});
		});

		it('sets isValidating(false) after taken handle response', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockResolvedValue({ data: { is_valid: false } });

			debouncedHandleValidate({
				val: 'taken-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(mockSetIsValidating).toHaveBeenLastCalledWith(false);
			});
		});
	});

	// ─── API error handling ───────────────────────────────────────────────────
	describe('API error handling', () => {
		it('sets generic error message on API failure', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockRejectedValue(new Error('Network error'));

			debouncedHandleValidate({
				val: 'some-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldError).toHaveBeenCalledWith(
					'handle',
					'Unable to validate handle. Please try again.',
				);
			});
		});

		it('sets "Invalid handle" error for error code 5231', async () => {
			const formik = makeFormik();
			const apiError = { response: { data: { code: '5231' } } };
			mockValidateCommunityHandleAPI.mockRejectedValue(apiError);

			debouncedHandleValidate({
				val: 'some-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldError).toHaveBeenCalledWith('handle', 'Invalid handle');
			});
		});

		it('marks handle as touched on API error', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockRejectedValue(new Error('Network error'));

			debouncedHandleValidate({
				val: 'some-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(formik.setFieldTouched).toHaveBeenCalledWith('handle', true);
			});
		});

		it('sets isValidating(false) after API error', async () => {
			const formik = makeFormik();
			mockValidateCommunityHandleAPI.mockRejectedValue(new Error('Network error'));

			debouncedHandleValidate({
				val: 'some-handle',
				formik,
				setIsValidating: mockSetIsValidating,
			});

			await waitFor(() => {
				expect(mockSetIsValidating).toHaveBeenLastCalledWith(false);
			});
		});
	});
});
