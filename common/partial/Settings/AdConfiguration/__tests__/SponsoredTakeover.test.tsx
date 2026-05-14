import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import SponsoredTakeover, {
	defaultSponsoredTakeoverConfig,
	ISponsoredTakeoverConfig,
} from '../SponsoredTakeover';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		checked,
		onChange,
		disabled,
		type,
		id,
	}: {
		checked?: boolean;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
		type?: string;
		id?: string;
	}) => (
		<input
			id={id}
			data-testid='toggle-switch'
			type={type === 'switch' ? 'checkbox' : (type ?? 'checkbox')}
			checked={checked ?? false}
			onChange={onChange ?? (() => {})}
			disabled={disabled}
		/>
	),
}));

vi.mock('@assets/icons/AdMockupIcons', () => ({
	__esModule: true,
	PlayIcon: () => <svg data-testid='play-icon' />,
	HeartIcon: () => <svg data-testid='heart-icon' />,
	ChatIcon: () => <svg data-testid='chat-icon' />,
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	fieldName?: string;
	disabled?: boolean;
	config?: ISponsoredTakeoverConfig;
}

const Wrapper: React.FC<WrapperProps> = ({
	fieldName = 'web.sponsoredTakeover',
	disabled = false,
	config,
}) => {
	const formik = useFormik({
		initialValues: {
			web: { sponsoredTakeover: config ?? { ...defaultSponsoredTakeoverConfig } },
		},
		onSubmit: vi.fn(),
	});

	return (
		<FormikProvider value={formik}>
			<SponsoredTakeover fieldName={fieldName} disabled={disabled} />
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SponsoredTakeover', () => {
	describe('Rendering', () => {
		it('renders the Sponsored Takeover heading', () => {
			render(<Wrapper />);
			expect(screen.getByText('Sponsored Takeover')).toBeInTheDocument();
		});

		it('renders the section description', () => {
			render(<Wrapper />);
			expect(
				screen.getByText('Complete takeover of the feed for direct sold sponsored content'),
			).toBeInTheDocument();
		});

		it('renders the toggle switch', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('toggle-switch')).toBeInTheDocument();
		});
	});

	describe('Active state', () => {
		it('shows takeover tiles when isActive is true', () => {
			render(<Wrapper config={{ isActive: true }} />);
			// 10 tiles are rendered, each with a play icon
			const playIcons = screen.getAllByTestId('play-icon');
			expect(playIcons).toHaveLength(10);
		});

		it('hides takeover tiles when isActive is false', () => {
			render(<Wrapper config={{ isActive: false }} />);
			expect(screen.queryByTestId('play-icon')).not.toBeInTheDocument();
		});
	});

	describe('Default values', () => {
		it('defaultSponsoredTakeoverConfig has isActive true', () => {
			expect(defaultSponsoredTakeoverConfig.isActive).toBe(true);
		});
	});

	describe('Disabled state', () => {
		it('toggle switch is disabled when disabled prop is true', () => {
			render(<Wrapper disabled />);
			expect(screen.getByTestId('toggle-switch')).toBeDisabled();
		});

		it('toggle switch is enabled when disabled prop is false', () => {
			render(<Wrapper disabled={false} />);
			expect(screen.getByTestId('toggle-switch')).not.toBeDisabled();
		});
	});

	describe('Toggle interaction', () => {
		it('toggle reflects isActive checked state', () => {
			render(<Wrapper config={{ isActive: true }} />);
			expect(screen.getByTestId('toggle-switch')).toBeChecked();
		});

		it('toggle is unchecked when isActive is false', () => {
			render(<Wrapper config={{ isActive: false }} />);
			expect(screen.getByTestId('toggle-switch')).not.toBeChecked();
		});
	});
});
