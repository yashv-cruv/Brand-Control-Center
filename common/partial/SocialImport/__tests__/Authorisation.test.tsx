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
	default: ({
		id,
		name,
		value,
		onChange,
		onBlur,
		type,
		placeholder,
		disabled,
		invalidFeedback,
	}: any) => (
		<>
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
			{invalidFeedback && <span data-testid={`error-${name}`}>{invalidFeedback}</span>}
		</>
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
			data-testid='auth-toggle'
			className={className}
		/>
	),
}));

vi.mock('@components/CustomSelect', () => ({
	default: ({ options, value, onChange, onBlur }: any) => (
		<select
			data-testid='auth-type-select'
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

import Authorisation, { initialAuthorisationValues } from '../Authorisation';

describe('initialAuthorisationValues', () => {
	it('exports default values with is_authorisation_available false', () => {
		expect(initialAuthorisationValues.is_authorisation_available).toBe(false);
	});

	it('has default authorization type of basic', () => {
		expect(initialAuthorisationValues.authorization.type).toBe('basic');
	});

	it('has empty username, password, and token by default', () => {
		expect(initialAuthorisationValues.authorization.username).toBe('');
		expect(initialAuthorisationValues.authorization.password).toBe('');
		expect(initialAuthorisationValues.authorization.token).toBe('');
	});
});

describe('Authorisation component', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders the "Authorization" heading', () => {
		render(<Authorisation />);
		expect(screen.getByText('Authorization')).toBeInTheDocument();
	});

	it('renders the toggle switch', () => {
		render(<Authorisation />);
		expect(screen.getByTestId('auth-toggle')).toBeInTheDocument();
	});

	it('toggle is unchecked by default', () => {
		render(<Authorisation />);
		expect(screen.getByTestId('auth-toggle')).not.toBeChecked();
	});

	it('does not show auth fields when toggle is off', () => {
		render(<Authorisation />);
		expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
		expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
	});

	it('shows auth type selector and basic auth fields when toggle is enabled', async () => {
		render(<Authorisation />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => {
			expect(screen.getByTestId('auth-type-select')).toBeInTheDocument();
		});
		expect(screen.getByLabelText('Username')).toBeInTheDocument();
		expect(screen.getByLabelText('Password')).toBeInTheDocument();
	});

	it('shows Basic Auth and Bearer Token options in the type selector', async () => {
		render(<Authorisation />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => screen.getByTestId('auth-type-select'));
		expect(screen.getByText('Basic Auth')).toBeInTheDocument();
		expect(screen.getByText('Bearer Token')).toBeInTheDocument();
	});

	it('shows token field when Bearer Token type is selected', async () => {
		render(<Authorisation />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => screen.getByTestId('auth-type-select'));
		await userEvent.selectOptions(screen.getByTestId('auth-type-select'), 'bearer');
		await waitFor(() => {
			expect(screen.getByLabelText('Token')).toBeInTheDocument();
		});
	});

	it('hides username/password fields when Bearer Token is selected', async () => {
		render(<Authorisation />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => screen.getByTestId('auth-type-select'));
		await userEvent.selectOptions(screen.getByTestId('auth-type-select'), 'bearer');
		await waitFor(() => {
			expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
			expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
		});
	});

	it('calls onChange with correct payload when form is submitted', async () => {
		const onChange = vi.fn();
		render(<Authorisation onChange={onChange} />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => expect(onChange).toHaveBeenCalled());
		const latestCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
		expect(latestCall).toHaveProperty('is_authorisation_available');
		expect(latestCall).toHaveProperty('authorization');
	});

	it('calls onError with false initially (no errors)', async () => {
		const onError = vi.fn();
		render(<Authorisation onError={onError} />);
		await waitFor(() => expect(onError).toHaveBeenCalled());
		expect(onError).toHaveBeenCalledWith(false);
	});

	it('disables the toggle when isDisable prop is true', () => {
		render(<Authorisation isDisable={true} />);
		expect(screen.getByTestId('auth-toggle')).toBeDisabled();
	});

	it('does not disable the toggle when isDisable is false', () => {
		render(<Authorisation isDisable={false} />);
		expect(screen.getByTestId('auth-toggle')).not.toBeDisabled();
	});

	it('initialises with provided initialSetValues', async () => {
		const initialSetValues = {
			is_authorisation_available: true,
			authorization: { type: 'bearer', username: '', password: '', token: 'mytoken' },
		};
		// urlIsExist=true prevents the effect that resets the toggle when url is absent
		render(<Authorisation initialSetValues={initialSetValues} urlIsExist={true} />);
		await waitFor(() => {
			expect(screen.getByTestId('auth-toggle')).toBeChecked();
		});
	});

	it('resets toggle to false when urlIsExist becomes false while toggle is on', async () => {
		const { rerender } = render(<Authorisation urlIsExist={true} />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => expect(screen.getByTestId('auth-toggle')).toBeChecked());
		rerender(<Authorisation urlIsExist={false} />);
		await waitFor(() => {
			expect(screen.getByTestId('auth-toggle')).not.toBeChecked();
		});
	});

	it('renders Auth type label when toggle is enabled', async () => {
		render(<Authorisation />);
		await userEvent.click(screen.getByTestId('auth-toggle'));
		await waitFor(() => screen.getByTestId('auth-type-select'));
		expect(screen.getByText('Auth type')).toBeInTheDocument();
	});
});
