import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import InStreamAds, { defaultInStreamConfig, IInStreamConfig } from '../InStreamAds';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		label,
		checked,
		onChange,
		disabled,
		type,
		id,
	}: {
		label?: string;
		checked?: boolean;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
		type?: string;
		id?: string;
	}) => (
		<label htmlFor={id}>
			<input
				id={id}
				type={type === 'switch' ? 'checkbox' : (type ?? 'checkbox')}
				checked={checked ?? false}
				onChange={onChange ?? (() => {})}
				disabled={disabled}
				aria-label={label}
			/>
			{label}
		</label>
	),
}));

vi.mock('@components/CustomSelect', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		disabled,
		placeholder,
	}: {
		value?: string;
		onChange?: (val: string) => void;
		disabled?: boolean;
		placeholder?: string;
	}) => (
		<select
			value={value ?? ''}
			disabled={disabled}
			onChange={(e) => onChange?.(e.target.value)}
			aria-label={placeholder}>
			{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
				<option key={n} value={String(n)}>
					{n}
				</option>
			))}
		</select>
	),
}));

vi.mock('@assets/icons/AdMockupIcons', () => ({
	__esModule: true,
	ScanFrameIcon: () => <svg data-testid='scan-frame-icon' />,
}));

vi.mock('../AdEvents', () => ({
	__esModule: true,
	default: () => <div data-testid='ad-events' />,
}));

vi.mock('../ControlsSection', () => ({
	__esModule: true,
	default: () => <div data-testid='controls-section' />,
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	fieldName?: string;
	disabled?: boolean;
	config?: IInStreamConfig;
}

const Wrapper: React.FC<WrapperProps> = ({
	fieldName = 'web.instream',
	disabled = false,
	config,
}) => {
	const formik = useFormik({
		initialValues: {
			web: { instream: config ?? { ...defaultInStreamConfig } },
		},
		onSubmit: vi.fn(),
	});

	return (
		<FormikProvider value={formik}>
			<InStreamAds fieldName={fieldName} disabled={disabled} />
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('InStreamAds', () => {
	describe('Rendering', () => {
		it('renders the In-Stream Ads heading', () => {
			render(<Wrapper />);
			expect(screen.getByText('In-Stream Ads')).toBeInTheDocument();
		});

		it('renders the section description', () => {
			render(<Wrapper />);
			expect(
				screen.getByText(
					'Video ads that can appear before, in-between or at the end of content video',
				),
			).toBeInTheDocument();
		});

		it('renders Start Content Video and Repeat Frequency selects when active', () => {
			render(<Wrapper />);
			expect(screen.getByText('Start Content Video')).toBeInTheDocument();
			expect(screen.getByText('Repeat Frequency')).toBeInTheDocument();
		});

		it('renders AdEvents sub-component', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('ad-events')).toBeInTheDocument();
		});

		it('renders ControlsSection sub-component', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('controls-section')).toBeInTheDocument();
		});

		it('renders Pre-roll, Mid-roll and Post-roll ad type cards', () => {
			render(<Wrapper />);
			expect(screen.getByText('Pre-roll')).toBeInTheDocument();
			expect(screen.getByText('Mid-roll')).toBeInTheDocument();
			expect(screen.getByText('Post-roll')).toBeInTheDocument();
		});

		it('renders roll descriptions', () => {
			render(<Wrapper />);
			expect(screen.getByText('Plays before content starts.')).toBeInTheDocument();
			expect(screen.getByText('Interrupts at mid-point.')).toBeInTheDocument();
			expect(screen.getByText('Plays after content ends.')).toBeInTheDocument();
		});
	});

	describe('Active / Inactive toggle', () => {
		it('hides content when isActive is false', () => {
			render(<Wrapper config={{ ...defaultInStreamConfig, isActive: false }} />);
			expect(screen.queryByText('Start Content Video')).not.toBeInTheDocument();
			expect(screen.queryByText('Pre-roll')).not.toBeInTheDocument();
		});

		it('shows content when isActive is true', () => {
			render(<Wrapper config={{ ...defaultInStreamConfig, isActive: true }} />);
			expect(screen.getByText('Start Content Video')).toBeInTheDocument();
		});
	});

	describe('Default values', () => {
		it('defaultInStreamConfig has preRoll, midRoll, postRoll enabled', () => {
			expect(defaultInStreamConfig.preRoll).toBe(true);
			expect(defaultInStreamConfig.midRoll).toBe(true);
			expect(defaultInStreamConfig.postRoll).toBe(true);
		});

		it('defaultInStreamConfig has isActive true', () => {
			expect(defaultInStreamConfig.isActive).toBe(true);
		});

		it('defaultInStreamConfig has startContentVideo "2"', () => {
			expect(defaultInStreamConfig.startContentVideo).toBe('2');
		});
	});

	describe('Disabled state', () => {
		it('disables select elements when disabled prop is true', () => {
			render(<Wrapper disabled />);
			const selects = screen.getAllByRole('combobox');
			selects.forEach((s) => expect(s).toBeDisabled());
		});
	});

	describe('Roll toggles', () => {
		it('renders all three roll toggles when active', () => {
			render(<Wrapper config={{ ...defaultInStreamConfig }} />);
			// All three roll cards are rendered — verify by label text presence
			expect(screen.getByText('Pre-roll')).toBeInTheDocument();
			expect(screen.getByText('Mid-roll')).toBeInTheDocument();
			expect(screen.getByText('Post-roll')).toBeInTheDocument();
		});

		it('renders all checkboxes (one per roll card + one active toggle)', () => {
			render(
				<Wrapper
					config={{
						...defaultInStreamConfig,
						preRoll: true,
						midRoll: true,
						postRoll: true,
					}}
				/>,
			);
			// 1 isActive switch + 3 roll switches = 4 total checkboxes
			const checkboxes = screen.getAllByRole('checkbox');
			expect(checkboxes.length).toBeGreaterThanOrEqual(4);
		});
	});
});
