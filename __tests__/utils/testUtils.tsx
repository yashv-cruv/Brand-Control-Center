import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';
import { vi } from 'vitest';

/**
 * Custom render function that wraps components with common providers
 */
export const renderWithProviders = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) => {
	// You can add common providers here if needed
	// For example: ThemeProvider, AuthProvider, etc.
	return render(ui, { ...options });
};

/**
 * Mock Formik field handlers
 */
export const createMockFormik = (values: any = {}, overrides: any = {}) => ({
	values,
	errors: {},
	touched: {},
	isSubmitting: false,
	isValidating: false,
	submitCount: 0,
	dirty: false,
	isValid: true,
	handleChange: vi.fn(),
	handleBlur: vi.fn(),
	handleSubmit: vi.fn(),
	handleReset: vi.fn(),
	setFieldValue: vi.fn(),
	setFieldError: vi.fn(),
	setFieldTouched: vi.fn(),
	validateForm: vi.fn(),
	validateField: vi.fn(),
	resetForm: vi.fn(),
	submitForm: vi.fn(),
	setErrors: vi.fn(),
	setSubmitting: vi.fn(),
	setTouched: vi.fn(),
	setValues: vi.fn(),
	setStatus: vi.fn(),
	setFormikState: vi.fn(),
	...overrides,
});

/**
 * Wait for async operations
 */
export const waitForAsync = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Create mock API response
 */
export const createMockApiResponse = (data: any, code: number = 200) => ({
	code,
	data,
	message: 'Success',
});

/**
 * Create mock API error
 */
export const createMockApiError = (message: string = 'Error', code: number = 400) => ({
	code,
	message,
	data: null,
});

// Re-export everything from testing-library
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
export { vi } from 'vitest';
