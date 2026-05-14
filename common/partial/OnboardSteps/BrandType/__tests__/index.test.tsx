import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/v2/brand', () => ({
	getBrandTypeAPI: vi.fn(),
	patchBrandTypeAPI: vi.fn(),
}));

// ─── Permission mocks ─────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({
		brandInfo: { type: 1, traffic: '1M - 5M' },
		setBrandInfo: vi.fn(),
	})),
}));

// ─── Notification mock ───────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();
vi.mock('@providers/useRudderAnalytics', () => ({
	useRudderEvents: vi.fn(() => ({ track: mockTrack })),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterRight = ({ children }: any) => (
		<div data-testid='card-footer-right'>{children}</div>
	);
	return { default: Card, CardBody, CardHeader, CardFooter, CardFooterRight };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable }: any) => (
		<button onClick={onClick} disabled={!!isDisable} data-testid='continue-btn'>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children }: any) => <div data-testid='alert'>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Checks', () => {
	const Checks = ({ id, label, name, value, onChange, checked, disabled }: any) => (
		<input
			type='radio'
			id={id}
			aria-label={label}
			name={name}
			value={value}
			onChange={onChange}
			checked={typeof checked === 'boolean' ? checked : checked === value}
			disabled={!!disabled}
			data-testid={`radio-${id}`}
		/>
	);
	const ChecksGroup = ({ children }: any) => <div>{children}</div>;
	return { default: Checks, ChecksGroup };
});

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/CustomSelect', () => ({
	default: ({ options, value, onChange, disabled, placeholder }: any) => (
		<select
			data-testid='industry-select'
			value={value}
			onChange={(e) => onChange(Number(e.target.value) || e.target.value)}
			disabled={!!disabled}>
			<option value=''>{placeholder}</option>
			{options.map((opt: any) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import BrandType from '../index';
import { getBrandTypeAPI, patchBrandTypeAPI } from '@lib/api/v2/brand';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockBrandData = { type: 1, traffic: '1M - 5M', industry_type: 3 };

const resolveGetWith = (
	data: { type: number; traffic: string; industry_type: number | null } = mockBrandData,
) => (getBrandTypeAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 200, data });

const pendingGetApi = () =>
	(getBrandTypeAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));

const rejectGetApi = () =>
	(getBrandTypeAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const resolvePatchWith = (code = 200) =>
	(patchBrandTypeAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code });

const rejectPatchApi = () =>
	(patchBrandTypeAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Patch Error'));

const defaultProps = {
	onStepCompleted: vi.fn(),
	onSuccessStep: vi.fn().mockResolvedValue(undefined),
	isStepCompleted: false,
};

const renderComponent = (props = {}) => render(<BrandType {...defaultProps} {...props} />);

const renderAndWait = async (props = {}) => {
	renderComponent(props);
	await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('BrandType', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		resolveGetWith();
		resolvePatchWith();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
		(useOptionsStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
			brandInfo: { type: 1, traffic: '1M - 5M' },
			setBrandInfo: vi.fn(),
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('renders spinner before getBrandTypeAPI resolves', () => {
			pendingGetApi();
			renderComponent();
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			await renderAndWait();
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('calls getBrandTypeAPI even when it rejects', async () => {
			rejectGetApi();
			renderComponent();
			await waitFor(() => expect(getBrandTypeAPI).toHaveBeenCalledTimes(1));
		});
	});

	// ─── Initial data fetch ───────────────────────────────────────────────────
	describe('Initial data fetch', () => {
		it('calls getBrandTypeAPI on mount', async () => {
			await renderAndWait();
			expect(getBrandTypeAPI).toHaveBeenCalledTimes(1);
		});

		it('populates industry select with fetched industry_type', async () => {
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			expect(screen.getByTestId('industry-select')).toHaveValue('3');
		});

		it('sets category radio from fetched type', async () => {
			resolveGetWith({ type: 2, traffic: '5M - 10M', industry_type: null });
			await renderAndWait();
			expect(screen.getByTestId('radio-categoryTwo')).toBeChecked();
		});

		it('sets traffic radio from fetched traffic', async () => {
			resolveGetWith({ type: 1, traffic: '5M - 10M', industry_type: null });
			await renderAndWait();
			expect(screen.getByTestId('radio-trafficThree')).toBeChecked();
		});
	});

	// ─── Continue button disabled state ───────────────────────────────────────
	describe('Continue button disabled state', () => {
		it('is disabled when no industryType', async () => {
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: null });
			await renderAndWait();
			expect(screen.getByTestId('continue-btn')).toBeDisabled();
		});

		it('is disabled when permission denied', async () => {
			(hasPermission as any).mockReturnValue(false);
			await renderAndWait();
			expect(screen.getByTestId('continue-btn')).toBeDisabled();
		});

		it('is enabled when all fields filled and permission granted', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait();
			await waitFor(() => expect(screen.getByTestId('continue-btn')).not.toBeDisabled());
		});

		it('checks brand_type permission with create/edit', async () => {
			await renderAndWait();
			expect(hasPermission).toHaveBeenCalledWith('brand_type', ['create', 'edit'], true);
		});
	});

	// ─── Form submission ──────────────────────────────────────────────────────
	describe('Form submission', () => {
		it('calls patchBrandTypeAPI with correct payload', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait();
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() =>
				expect(patchBrandTypeAPI).toHaveBeenCalledWith({
					type: 1,
					traffic: '1M - 5M',
					industry_type: 3,
				}),
			);
		});

		it('calls onSuccessStep after successful patch', async () => {
			const mockOnSuccessStep = vi.fn().mockResolvedValue(undefined);
			resolveGetWith(mockBrandData);
			await renderAndWait({ onSuccessStep: mockOnSuccessStep });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(mockOnSuccessStep).toHaveBeenCalledTimes(1));
		});

		it('calls onStepCompleted with true for RMN brand (retail + traffic >= 1M)', async () => {
			const mockOnStepCompleted = vi.fn();
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait({ onStepCompleted: mockOnStepCompleted });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(mockOnStepCompleted).toHaveBeenCalledWith(true));
		});

		it('calls onStepCompleted with false for under 1M retail brand', async () => {
			const mockOnStepCompleted = vi.fn();
			resolveGetWith({ type: 1, traffic: 'under 1M', industry_type: 3 });
			await renderAndWait({ onStepCompleted: mockOnStepCompleted });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(mockOnStepCompleted).toHaveBeenCalledWith(false));
		});

		it('calls onStepCompleted with false for non-retail brand', async () => {
			const mockOnStepCompleted = vi.fn();
			resolveGetWith({ type: 2, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait({ onStepCompleted: mockOnStepCompleted });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(mockOnStepCompleted).toHaveBeenCalledWith(false));
		});

		it('shows spinner during submit', async () => {
			resolveGetWith(mockBrandData);
			(patchBrandTypeAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			await renderAndWait();
			await userEvent.click(screen.getByTestId('continue-btn'));
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after submit completes', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait();
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
		});

		it('hides spinner when patchBrandTypeAPI rejects', async () => {
			resolveGetWith(mockBrandData);
			rejectPatchApi();
			await renderAndWait();
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
		});
	});

	// ─── Rudder analytics tracking ────────────────────────────────────────────
	describe('Analytics tracking', () => {
		it('tracks BrandTypeAdded when isStepCompleted is false', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait({ isStepCompleted: false });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() =>
				expect(mockTrack).toHaveBeenCalledWith('BrandTypeAdded', {
					brand_business_category: 1,
					traffic_range: '1M - 5M',
				}),
			);
		});

		it('tracks BrandTypeEdited when isStepCompleted is true', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait({ isStepCompleted: true });
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() =>
				expect(mockTrack).toHaveBeenCalledWith('BrandTypeEdited', {
					brand_business_category: 1,
					traffic_range: '1M - 5M',
				}),
			);
		});

		it('does not track when patch returns non-200', async () => {
			resolveGetWith(mockBrandData);
			(patchBrandTypeAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 400 });
			await renderAndWait();
			await userEvent.click(screen.getByTestId('continue-btn'));
			await waitFor(() => expect(patchBrandTypeAPI).toHaveBeenCalledTimes(1));
			expect(mockTrack).not.toHaveBeenCalled();
		});
	});

	// ─── Alert messages ───────────────────────────────────────────────────────
	describe('Alert messages', () => {
		it('shows alert when category is Media (2)', async () => {
			resolveGetWith({ type: 2, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			expect(screen.getByTestId('alert')).toHaveTextContent(
				'Media Brand is still in development',
			);
		});

		it('shows alert when category is Consumer (3)', async () => {
			resolveGetWith({ type: 3, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			expect(screen.getByTestId('alert')).toHaveTextContent(
				'Consumer Brand is still in development',
			);
		});

		it('shows under 1M alert for retail brand with low traffic', async () => {
			resolveGetWith({ type: 1, traffic: 'under 1M', industry_type: 3 });
			await renderAndWait();
			expect(screen.getByTestId('alert')).toHaveTextContent(
				"can't launch a Community Media Network",
			);
		});

		it('does not show alert for retail brand with sufficient traffic', async () => {
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});
	});

	// ─── Read-only field behaviour ────────────────────────────────────────────
	describe('Read-only field', () => {
		it('disables industry select when isReadOnlyField returns true', async () => {
			(isReadOnlyField as any).mockReturnValue(true);
			await renderAndWait();
			expect(screen.getByTestId('industry-select')).toBeDisabled();
		});

		it('disables category radio buttons when isReadOnlyField returns true', async () => {
			(isReadOnlyField as any).mockReturnValue(true);
			await renderAndWait();
			expect(screen.getByTestId('radio-categoryOne')).toBeDisabled();
			expect(screen.getByTestId('radio-categoryTwo')).toBeDisabled();
			expect(screen.getByTestId('radio-categoryThree')).toBeDisabled();
		});

		it('disables traffic radio buttons when isReadOnlyField returns true', async () => {
			(isReadOnlyField as any).mockReturnValue(true);
			await renderAndWait();
			expect(screen.getByTestId('radio-trafficOne')).toBeDisabled();
		});
	});

	// ─── Category selection ───────────────────────────────────────────────────
	describe('Category selection', () => {
		it('changes category when clicking category box', async () => {
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			await userEvent.click(document.getElementById('categoryTwo')!);
			expect(screen.getByTestId('radio-categoryTwo')).toBeChecked();
		});

		it('does not change category when isReadOnlyField returns true', async () => {
			(isReadOnlyField as any).mockReturnValue(true);
			resolveGetWith({ type: 1, traffic: '1M - 5M', industry_type: 3 });
			await renderAndWait();
			await userEvent.click(document.getElementById('categoryTwo')!);
			expect(screen.getByTestId('radio-categoryOne')).toBeChecked();
		});
	});

	// ─── Industry type selection ──────────────────────────────────────────────
	describe('Industry type selection', () => {
		it('updates industry type when select changes', async () => {
			resolveGetWith(mockBrandData);
			await renderAndWait();
			await userEvent.selectOptions(screen.getByTestId('industry-select'), '4');
			expect(screen.getByTestId('industry-select')).toHaveValue('4');
		});
	});

	// ─── Step 1 of 4 header ───────────────────────────────────────────────────
	describe('Header content', () => {
		it('renders step number text', async () => {
			await renderAndWait();
			expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
		});

		it('renders heading text', async () => {
			await renderAndWait();
			expect(screen.getByText('Choose your brand type')).toBeInTheDocument();
		});
	});
});
