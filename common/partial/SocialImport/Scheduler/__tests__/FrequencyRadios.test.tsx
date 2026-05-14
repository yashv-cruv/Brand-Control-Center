import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import FrequencyRadios from '../FrequencyRadios';
import type { Option } from '../type';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		id,
		label,
		value,
		name,
		checked,
		onChange,
		disabled,
	}: {
		id?: string;
		label?: string;
		value?: string;
		name?: string;
		checked?: string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
	}) => (
		<input
			id={id}
			data-testid={`radio-${id}`}
			type='radio'
			name={name}
			value={value}
			aria-label={label}
			checked={checked === value}
			onChange={onChange ?? (() => {})}
			disabled={disabled}
		/>
	),
	ChecksGroup: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='checks-group' className={className}>
			{children}
		</div>
	),
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	index?: number;
	fieldName?: string;
	options?: Option[];
	direction?: 'row' | 'column';
	onChange?: (e: any, index?: number) => void;
	initialValue?: string;
}

const Wrapper: React.FC<WrapperProps> = ({
	index = 0,
	fieldName = 'importFrequency',
	options = [],
	direction,
	onChange,
	initialValue = 'daily',
}) => {
	const formik = useFormik({
		initialValues: {
			schedulers: [{ [fieldName]: initialValue }],
		},
		onSubmit: vi.fn(),
	});

	return (
		<FormikProvider value={formik}>
			<FrequencyRadios
				index={index}
				name={fieldName}
				options={options}
				direction={direction}
				onChange={onChange}
			/>
		</FormikProvider>
	);
};

// ─── Test data ────────────────────────────────────────────────────────────────
const options: Option[] = [
	{ id: 'hourly', label: 'Hourly', value: 'hourly' },
	{ id: 'daily', label: 'Daily', value: 'daily' },
	{
		id: 'weekly',
		label: 'Weekly',
		value: 'weekly',
		description: 'Once per week',
	},
	{ id: 'monthly', label: 'Monthly', value: 'monthly', disabled: true },
];

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('FrequencyRadios', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering', () => {
		it('renders a radio input for each provided option', () => {
			render(<Wrapper options={options} />);
			expect(screen.getByTestId('radio-hourly')).toBeInTheDocument();
			expect(screen.getByTestId('radio-daily')).toBeInTheDocument();
			expect(screen.getByTestId('radio-weekly')).toBeInTheDocument();
			expect(screen.getByTestId('radio-monthly')).toBeInTheDocument();
		});

		it('renders the description text when an option has one', () => {
			render(<Wrapper options={options} />);
			expect(screen.getByText('Once per week')).toBeInTheDocument();
		});

		it('does not render a description for options without one', () => {
			render(<Wrapper options={options} />);
			// Only the weekly option has a description
			const descriptions = screen.queryAllByText(/per/i);
			expect(descriptions).toHaveLength(1);
		});

		it('renders nothing when options array is empty', () => {
			render(<Wrapper options={[]} />);
			expect(screen.queryByRole('radio')).not.toBeInTheDocument();
		});

		it('passes disabled flag to the underlying input', () => {
			render(<Wrapper options={options} />);
			expect(screen.getByTestId('radio-monthly')).toBeDisabled();
		});
	});

	describe('Layout direction', () => {
		it('applies row layout classes when direction is not specified (default)', () => {
			render(<Wrapper options={options} />);
			expect(screen.getByTestId('checks-group').className).toContain('d-flex gap-4');
		});

		it('applies column layout classes when direction is "column"', () => {
			render(<Wrapper options={options} direction='column' />);
			expect(screen.getByTestId('checks-group').className).toContain(
				'd-flex flex-column gap-2',
			);
		});

		it('applies row layout classes when direction is explicitly "row"', () => {
			render(<Wrapper options={options} direction='row' />);
			expect(screen.getByTestId('checks-group').className).toContain('d-flex gap-4');
		});
	});

	describe('Checked state reflects Formik value', () => {
		it('marks the radio matching the current Formik value as checked', () => {
			render(<Wrapper options={options} fieldName='importFrequency' initialValue='weekly' />);
			expect(screen.getByTestId('radio-weekly')).toBeChecked();
		});

		it('does not mark other radios as checked', () => {
			render(<Wrapper options={options} fieldName='importFrequency' initialValue='weekly' />);
			expect(screen.getByTestId('radio-hourly')).not.toBeChecked();
			expect(screen.getByTestId('radio-daily')).not.toBeChecked();
			expect(screen.getByTestId('radio-monthly')).not.toBeChecked();
		});

		it('reflects the default initial value', () => {
			render(<Wrapper options={options} fieldName='importFrequency' initialValue='daily' />);
			expect(screen.getByTestId('radio-daily')).toBeChecked();
		});
	});

	describe('Interaction', () => {
		it('calls the onChange callback with the event and the index when a radio is clicked', () => {
			const onChange = vi.fn();
			render(<Wrapper options={options} onChange={onChange} index={0} />);
			fireEvent.click(screen.getByTestId('radio-hourly'));
			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith(expect.any(Object), 0);
		});

		it('does not throw when onChange is not provided', () => {
			expect(() => {
				render(<Wrapper options={options} />);
				fireEvent.click(screen.getByTestId('radio-hourly'));
			}).not.toThrow();
		});

		it('passes the correct Formik field name to each radio input', () => {
			render(<Wrapper options={options} fieldName='importFrequency' index={0} />);
			const radio = screen.getByTestId('radio-daily');
			expect((radio as HTMLInputElement).name).toBe('schedulers.0.importFrequency');
		});
	});
});
