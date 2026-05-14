import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import DayTimeZoneRow from '../DayTimeZoneRow';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		type,
		value,
		onChange,
	}: {
		type?: string;
		value?: string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	}) => (
		<input
			data-testid='time-input'
			type={type}
			value={value ?? ''}
			onChange={onChange ?? (() => {})}
		/>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({
		children,
		className,
		title,
	}: {
		children?: React.ReactNode;
		className?: string;
		title?: string;
	}) => (
		<div data-testid='tz-tooltip' className={className} title={title}>
			{children}
		</div>
	),
}));

vi.mock('@components/CustomSelect', () => ({
	__esModule: true,
	default: ({
		options,
		placeholder,
		value,
		onChange,
		disabled,
	}: {
		options?: any[];
		placeholder?: string;
		value?: any;
		onChange?: (val: any) => void;
		disabled?: boolean;
	}) => (
		<select
			data-testid={placeholder?.includes('zone') ? 'tz-select' : 'day-select'}
			value={value ?? ''}
			disabled={disabled}
			onChange={(e) => onChange?.(e.target.value)}>
			{options?.map((opt) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	),
}));

vi.mock('@common/data/timeUtils', () => ({
	__esModule: true,
	TIME_ZONE: [
		{ value: 'UTC', label: 'UTC' },
		{ value: 'America/New_York', label: 'Eastern Time' },
	],
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	index?: number;
	dayField?: string;
	timeField?: string;
	timeZoneField?: string;
	isEditMode?: boolean;
	dayConfig?: { label: string; options: any[]; disabled: boolean };
	initialValues?: Record<string, any>;
}

const Wrapper: React.FC<WrapperProps> = ({
	index = 0,
	dayField = 'importDay',
	timeField = 'importTime',
	timeZoneField = 'importTimeZone',
	isEditMode = false,
	dayConfig = { label: 'Day', options: [{ value: 0, label: 'Monday' }], disabled: false },
	initialValues = {},
}) => {
	const formik = useFormik({
		initialValues: {
			schedulers: [
				{
					importFrequency: 'daily',
					importDay: null,
					importTime: '',
					importTimeZone: 'UTC',
					postTime: '',
					postTimeZone: '',
					postingType: 'draft',
					postFrequency: 'postDaily',
					...initialValues,
				},
			],
		},
		onSubmit: vi.fn(),
		validateOnChange: false,
	});

	return (
		<FormikProvider value={formik}>
			<DayTimeZoneRow
				index={index}
				dayField={dayField}
				timeField={timeField}
				timeZoneField={timeZoneField}
				dayConfig={dayConfig}
				isEditMode={isEditMode}
			/>
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('DayTimeZoneRow', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering', () => {
		it('renders the day label from dayConfig', () => {
			render(<Wrapper dayConfig={{ label: 'Import Day', options: [], disabled: false }} />);
			expect(screen.getByText('Import Day')).toBeInTheDocument();
		});

		it('renders the time input', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('time-input')).toBeInTheDocument();
		});

		it('renders time input as type "time"', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('time-input')).toHaveAttribute('type', 'time');
		});

		it('renders "Time zone" label', () => {
			render(<Wrapper />);
			expect(screen.getByText('Time zone')).toBeInTheDocument();
		});

		it('renders "Starting At" label when importFrequency is hourly', () => {
			render(<Wrapper initialValues={{ importFrequency: 'hourly', importDay: 1 }} />);
			expect(screen.getByText('Starting At')).toBeInTheDocument();
		});

		it('renders "Time" label when importFrequency is not hourly', () => {
			render(<Wrapper initialValues={{ importFrequency: 'daily' }} />);
			expect(screen.getByText('Time')).toBeInTheDocument();
		});

		it('renders required asterisk when dayConfig.disabled is false', () => {
			render(<Wrapper dayConfig={{ label: 'Day', options: [], disabled: false }} />);
			const requiredMarker = document.querySelector('.text-danger');
			expect(requiredMarker).not.toBeNull();
		});
	});

	describe('Timezone tooltip', () => {
		it('shows timezone tooltip with d-block class in edit mode', () => {
			render(<Wrapper isEditMode={true} />);
			expect(screen.getByTestId('tz-tooltip').className).toContain('d-block');
		});

		it('shows timezone tooltip with d-none class in create mode', () => {
			render(<Wrapper isEditMode={false} />);
			expect(screen.getByTestId('tz-tooltip').className).toContain('d-none');
		});

		it('disables the timezone select in edit mode', () => {
			render(<Wrapper isEditMode={true} />);
			expect(screen.getByTestId('tz-select')).toBeDisabled();
		});

		it('enables the timezone select in create mode', () => {
			render(<Wrapper isEditMode={false} />);
			expect(screen.getByTestId('tz-select')).not.toBeDisabled();
		});
	});

	describe('Post time auto-sync', () => {
		it('auto-sets postTime when timeField is postTime and importTime is set', async () => {
			const { rerender } = render(
				<Wrapper
					timeField='postTime'
					initialValues={{ importTime: '10:00', postTime: '', postingType: 'scheduled' }}
				/>,
			);
			// postTime should be set to importTime + 4 hours (14:00)
			await waitFor(() => {
				const input = screen.getByTestId('time-input') as HTMLInputElement;
				expect(input.value).toBe('14:00');
			});
		});
	});

	describe('Time input interaction', () => {
		it('calls setFieldValue when time input changes', async () => {
			render(<Wrapper timeField='importTime' />);
			const input = screen.getByTestId('time-input');
			fireEvent.change(input, { target: { value: '09:30' } });
			await waitFor(() => {
				expect((input as HTMLInputElement).value).toBe('09:30');
			});
		});
	});
});
