import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label, id }: any) => (
		<div>
			{label && <label htmlFor={id}>{label}</label>}
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ id, name, value, onChange, onBlur, type, placeholder, disabled }: any) => (
		<input
			id={id}
			name={name}
			value={value ?? ''}
			onChange={onChange}
			onBlur={onBlur}
			type={type || 'text'}
			placeholder={placeholder}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	default: ({ id, name, checked, onChange, disabled, type, className }: any) => (
		<input
			id={id}
			name={name}
			checked={checked}
			onChange={onChange}
			disabled={disabled}
			type={type === 'switch' ? 'checkbox' : type || 'checkbox'}
			data-testid='query-toggle'
			className={className}
		/>
	),
}));

vi.mock('@components/CustomSelect', () => ({
	default: ({ options, value, onChange, onBlur }: any) => (
		<select
			data-testid='key-select'
			value={value ?? ''}
			onChange={(e) => onChange(e.target.value)}
			onBlur={onBlur}>
			{options?.map((opt: any) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	),
}));

import QueryParameter, { initialQueryParamsValues } from '../QueryParameter';

// ─── initialQueryParamsValues ─────────────────────────────────────────────────
describe('initialQueryParamsValues', () => {
	it('exports is_query_available as false', () => {
		expect(initialQueryParamsValues.is_query_available).toBe(false);
	});

	it('exports page key as "page"', () => {
		expect(initialQueryParamsValues.query_params.page.key).toBe('page');
	});

	it('exports page value and max_value as empty defaults', () => {
		expect(initialQueryParamsValues.query_params.page.value).toBe('');
		expect(initialQueryParamsValues.query_params.page.max_value).toBe(0);
	});

	it('exports size value and max_value as empty defaults', () => {
		expect(initialQueryParamsValues.query_params.size.value).toBe('');
		expect(initialQueryParamsValues.query_params.size.max_value).toBe(0);
	});
});

// ─── QueryParameter component ─────────────────────────────────────────────────
describe('QueryParameter component', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders the "Query Parameter" heading', () => {
		render(<QueryParameter />);
		expect(screen.getByText('Query Parameter')).toBeInTheDocument();
	});

	it('renders the toggle switch', () => {
		render(<QueryParameter />);
		expect(screen.getByTestId('query-toggle')).toBeInTheDocument();
	});

	it('toggle is unchecked by default', () => {
		render(<QueryParameter />);
		expect(screen.getByTestId('query-toggle')).not.toBeChecked();
	});

	it('does not render parameter input fields when toggle is off', () => {
		render(<QueryParameter />);
		expect(screen.queryByPlaceholderText('Value')).not.toBeInTheDocument();
	});

	it('shows key selector and value/max-value inputs when toggle is enabled', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => {
			expect(screen.getByTestId('key-select')).toBeInTheDocument();
		});
		expect(screen.getAllByPlaceholderText('Value')).toHaveLength(2);
	});

	it('shows "page" and "offset" options in the key selector', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByTestId('key-select'));
		expect(screen.getByText('page')).toBeInTheDocument();
		expect(screen.getByText('offset')).toBeInTheDocument();
	});

	it('renders Key label when toggle is on', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByTestId('key-select'));
		expect(screen.getByText('Key')).toBeInTheDocument();
	});

	it('renders Value and Max Value labels when toggle is on', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByTestId('key-select'));
		expect(screen.getByText('Value')).toBeInTheDocument();
		expect(screen.getByText('Max Value')).toBeInTheDocument();
	});

	it('shows a disabled "size" input when toggle is on', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByDisplayValue('size'));
		const sizeInput = screen.getByDisplayValue('size');
		expect(sizeInput).toBeDisabled();
	});

	it('calls onChange with is_query_available false initially', async () => {
		const onChange = vi.fn();
		render(<QueryParameter onChange={onChange} />);
		await waitFor(() => expect(onChange).toHaveBeenCalled());
		const latestCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
		expect(latestCall.is_query_available).toBe(false);
	});

	it('shows parameter fields after toggling on, confirming form state change', async () => {
		const onChange = vi.fn();
		render(<QueryParameter onChange={onChange} />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		// The key-select appearing confirms formik state updated is_query_available to true
		await waitFor(() => {
			expect(screen.getByTestId('key-select')).toBeInTheDocument();
		});
		expect(onChange).toHaveBeenCalled();
	});

	it('calls onError with false when no validation errors', async () => {
		const onError = vi.fn();
		render(<QueryParameter onError={onError} />);
		await waitFor(() => expect(onError).toHaveBeenCalled());
		expect(onError).toHaveBeenCalledWith(false);
	});

	it('disables the toggle when isDisable is true', () => {
		render(<QueryParameter isDisable={true} />);
		expect(screen.getByTestId('query-toggle')).toBeDisabled();
	});

	it('initialises with provided initialSetValues', async () => {
		const initialSetValues = {
			is_query_available: true,
			query_params: {
				page: { key: 'page', value: '1', max_value: 100 },
				size: { value: '10', max_value: 50 },
			},
		};
		// urlIsExist=true prevents the effect that resets the toggle when url is absent
		render(<QueryParameter initialSetValues={initialSetValues} urlIsExist={true} />);
		await waitFor(() => {
			expect(screen.getByTestId('query-toggle')).toBeChecked();
		});
	});

	it('resets toggle to false when urlIsExist becomes false while toggle is on', async () => {
		const { rerender } = render(<QueryParameter urlIsExist={true} />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => expect(screen.getByTestId('query-toggle')).toBeChecked());
		rerender(<QueryParameter urlIsExist={false} />);
		await waitFor(() => {
			expect(screen.getByTestId('query-toggle')).not.toBeChecked();
		});
	});

	it('allows changing the key selector to offset', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByTestId('key-select'));
		await userEvent.selectOptions(screen.getByTestId('key-select'), 'offset');
		await waitFor(() => {
			expect((screen.getByTestId('key-select') as HTMLSelectElement).value).toBe('offset');
		});
	});

	it('hides inputs when toggle is switched off again', async () => {
		render(<QueryParameter />);
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => screen.getByTestId('key-select'));
		await userEvent.click(screen.getByTestId('query-toggle'));
		await waitFor(() => {
			expect(screen.queryByTestId('key-select')).not.toBeInTheDocument();
		});
	});
});
