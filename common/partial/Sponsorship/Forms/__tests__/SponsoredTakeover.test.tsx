import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import { SponsoredTakeover } from '../SponsoredTakeover';
import { INITIAL_VALUES } from '../functions';
import type { TFormValues } from '../types';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	__esModule: true,
	default: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='alert' className={className}>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		checked,
		onChange,
		id,
		type,
	}: {
		checked?: boolean;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		id?: string;
		type?: string;
	}) => (
		<input
			id={id}
			data-testid='allow-content-switch'
			type={type === 'switch' ? 'checkbox' : (type ?? 'checkbox')}
			checked={checked ?? false}
			onChange={onChange ?? (() => {})}
		/>
	),
}));

vi.mock('../SectionTitle', () => ({
	__esModule: true,
	default: ({ title }: { title: string }) => <div data-testid='section-title'>{title}</div>,
}));

vi.mock('../PlacementAndEnvironmentField', () => ({
	__esModule: true,
	PlacementAndEnvironmentField: () => <div data-testid='placement-env-field' />,
}));

vi.mock('../../../../helpers/helpers', () => ({
	__esModule: true,
	getOrdinal: (n: number) => `${n}th`,
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	selectedPostsCount?: number;
	allow_content_after_takeover?: boolean;
	canCreateOrEdit?: boolean;
}

const Wrapper: React.FC<WrapperProps> = ({
	selectedPostsCount = 0,
	allow_content_after_takeover = true,
	canCreateOrEdit = true,
}) => {
	const formik = useFormik<TFormValues>({
		initialValues: { ...INITIAL_VALUES, allow_content_after_takeover },
		onSubmit: vi.fn(),
	});

	return (
		<FormikProvider value={formik}>
			<SponsoredTakeover
				formik={formik}
				sponsorshipId='test-id'
				selectedPostsCount={selectedPostsCount}
				saveAsDraftToForm={vi.fn()}
				canCreateOrEdit={canCreateOrEdit}
			/>
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SponsoredTakeover (Sponsorship Form)', () => {
	describe('Rendering', () => {
		it('renders section title', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('section-title')).toBeInTheDocument();
		});

		it('renders allow-content toggle switch', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('allow-content-switch')).toBeInTheDocument();
		});

		it('toggle is checked when allow_content_after_takeover is true', () => {
			render(<Wrapper allow_content_after_takeover />);
			expect(screen.getByTestId('allow-content-switch')).toBeChecked();
		});

		it('toggle is unchecked when allow_content_after_takeover is false', () => {
			render(<Wrapper allow_content_after_takeover={false} />);
			expect(screen.getByTestId('allow-content-switch')).not.toBeChecked();
		});
	});

	describe('Alert — 5-video validation', () => {
		it('shows alert when allow_content_after_takeover is false and selectedPostsCount < 5', () => {
			render(<Wrapper allow_content_after_takeover={false} selectedPostsCount={3} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
			expect(
				screen.getByText('At least 5 videos are required when this setting is off.'),
			).toBeInTheDocument();
		});

		it('shows alert when allow_content_after_takeover is false and selectedPostsCount is 0', () => {
			render(<Wrapper allow_content_after_takeover={false} selectedPostsCount={0} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('does not show alert when allow_content_after_takeover is false and selectedPostsCount is exactly 5', () => {
			render(<Wrapper allow_content_after_takeover={false} selectedPostsCount={5} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('does not show alert when allow_content_after_takeover is false and selectedPostsCount > 5', () => {
			render(<Wrapper allow_content_after_takeover={false} selectedPostsCount={8} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('does not show alert when allow_content_after_takeover is true, even with fewer than 5 posts', () => {
			render(<Wrapper allow_content_after_takeover selectedPostsCount={2} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('shows Info icon inside the alert', () => {
			render(<Wrapper allow_content_after_takeover={false} selectedPostsCount={1} />);
			expect(screen.getByTestId('icon-Info')).toBeInTheDocument();
		});
	});
});
