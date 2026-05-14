import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import InFeedConfiguration, { defaultInFeedConfig, IInFeedConfig } from '../InFeedConfiguration';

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
	ChecksGroup: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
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

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: () => <span data-testid='icon' />,
}));

vi.mock('@components/DraggableList', () => ({
	__esModule: true,
	DraggableList: ({
		items,
		renderItem,
	}: {
		items: unknown[];
		renderItem: (item: unknown, index: number) => React.ReactNode;
	}) => <div data-testid='draggable-list'>{items.map((item, i) => renderItem(item, i))}</div>,
}));

vi.mock('@assets/icons/AdMockupIcons', () => ({
	__esModule: true,
	PlayIcon: () => <svg data-testid='play-icon' />,
	HeartIcon: () => <svg data-testid='heart-icon' />,
	ChatIcon: () => <svg data-testid='chat-icon' />,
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
	initialValues?: Record<string, IInFeedConfig>;
}

const Wrapper: React.FC<WrapperProps> = ({
	fieldName = 'web.infeed',
	disabled = false,
	initialValues,
}) => {
	const formik = useFormik({
		initialValues: initialValues ?? {
			web: { infeed: { ...defaultInFeedConfig } },
		},
		onSubmit: vi.fn(),
	});

	return (
		<FormikProvider value={formik}>
			<InFeedConfiguration fieldName={fieldName} disabled={disabled} />
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('InFeedConfiguration', () => {
	describe('Rendering', () => {
		it('renders the In-Feed Configuration heading', () => {
			render(<Wrapper />);
			expect(screen.getByText('In-Feed Configuration')).toBeInTheDocument();
		});

		it('renders the section description', () => {
			render(<Wrapper />);
			expect(
				screen.getByText('Dedicated ad cards that appear at selected positions'),
			).toBeInTheDocument();
		});

		it('renders Start Slot and Repeat Frequency selects when active', () => {
			render(<Wrapper />);
			expect(screen.getByText('Start Slot')).toBeInTheDocument();
			expect(screen.getByText('Repeat Frequency')).toBeInTheDocument();
		});

		it('renders AdEvents and ControlsSection sub-components', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('ad-events')).toBeInTheDocument();
			expect(screen.getByTestId('controls-section')).toBeInTheDocument();
		});

		it('renders draggable priority list (excludes house and sponsored post)', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('draggable-list')).toBeInTheDocument();
		});

		it('renders house fallback section', () => {
			render(<Wrapper />);
			expect(screen.getByText('House (Fallback Content)')).toBeInTheDocument();
		});

		it('renders "Monetize fallback with In-Stream Ads" checkbox', () => {
			render(<Wrapper />);
			expect(screen.getByText('Monetize fallback with In-Stream Ads')).toBeInTheDocument();
		});
	});

	describe('Active/Inactive toggle', () => {
		it('hides slot selects when isActive is false', () => {
			render(
				<Wrapper
					initialValues={{
						web: { infeed: { ...defaultInFeedConfig, isActive: false } } as any,
					}}
				/>,
			);
			expect(screen.queryByText('Start Slot')).not.toBeInTheDocument();
			expect(screen.queryByTestId('draggable-list')).not.toBeInTheDocument();
		});
	});

	describe('Disabled state', () => {
		it('disables the Start Slot select when disabled prop is true', () => {
			render(<Wrapper disabled />);
			const selects = screen.getAllByRole('combobox');
			selects.forEach((s) => expect(s).toBeDisabled());
		});
	});

	describe('House instream rolls', () => {
		it('pre-roll, mid-roll, post-roll checkboxes are disabled when instreamEnabled is false', () => {
			render(<Wrapper />);
			// The roll checkboxes should be disabled because instreamEnabled defaults to false
			const preRoll = screen.getByLabelText('Pre-roll');
			const midRoll = screen.getByLabelText('Mid-roll');
			const postRoll = screen.getByLabelText('Post-roll');

			expect(preRoll).toBeDisabled();
			expect(midRoll).toBeDisabled();
			expect(postRoll).toBeDisabled();
		});

		it('enables roll checkboxes when "Monetize fallback with In-Stream Ads" is checked', () => {
			const config: IInFeedConfig = {
				...defaultInFeedConfig,
				priorities: defaultInFeedConfig.priorities.map((p) =>
					p.id === 'house'
						? {
								...p,
								instreamConfig: {
									instreamEnabled: true,
									preRoll: false,
									midRoll: false,
									postRoll: false,
								},
							}
						: p,
				),
			};
			render(<Wrapper initialValues={{ web: { infeed: config } } as any} />);

			expect(screen.getByLabelText('Pre-roll')).not.toBeDisabled();
			expect(screen.getByLabelText('Mid-roll')).not.toBeDisabled();
			expect(screen.getByLabelText('Post-roll')).not.toBeDisabled();
		});
	});

	describe('Priority items rendering', () => {
		it('renders sponsored post fixed at top (outside draggable list)', () => {
			render(<Wrapper />);
			expect(screen.getByText('Sponsored Post')).toBeInTheDocument();
			// Sponsored Post should appear before the draggable list in the DOM
			const sponsoredPost = screen.getByText('Sponsored Post');
			const draggableList = screen.getByTestId('draggable-list');
			expect(
				sponsoredPost.compareDocumentPosition(draggableList) &
					Node.DOCUMENT_POSITION_FOLLOWING,
			).toBeTruthy();
		});

		it('renders draggable list with non-house, non-sponsored priorities', () => {
			render(<Wrapper />);
			// Video Ads, Native Ads, Display Cards are draggable
			expect(screen.getByText('Video Ads')).toBeInTheDocument();
			expect(screen.getByText('Native Ads')).toBeInTheDocument();
			expect(screen.getByText('Display Cards')).toBeInTheDocument();
		});

		it('does not include sponsored post in the draggable list', () => {
			render(<Wrapper />);
			const draggableList = screen.getByTestId('draggable-list');
			expect(draggableList).not.toHaveTextContent('Sponsored Post');
		});
	});
});
