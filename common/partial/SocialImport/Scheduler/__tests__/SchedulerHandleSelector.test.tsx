import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { hasPermission } from '@common/function/permissionUtils';
import SchedulerHandleSelector from '../SchedulerHandleSelector';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, isDisable }: { children?: React.ReactNode; isDisable?: boolean }) => (
		<button data-testid='add-handle-btn' disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({
		children,
		title,
		className,
	}: {
		children?: React.ReactNode;
		title?: string;
		className?: string;
	}) => (
		<div data-testid='tooltip' title={title} className={className}>
			{children}
		</div>
	),
}));

// Captures the setHandlesByBrand callback passed to SocialHandlesSelectorDropdown
let capturedSetHandlesByBrand: ((updated: any) => void) | null = null;

vi.mock('../../HandleSelectionDropdown', () => ({
	__esModule: true,
	default: ({
		children,
		setHandlesByBrand,
	}: {
		children?: React.ReactNode;
		setHandlesByBrand: (updated: any) => void;
	}) => {
		capturedSetHandlesByBrand = setHandlesByBrand;
		return (
			<div data-testid='handle-selector-dropdown'>
				{children}
				<button
					data-testid='simulate-handle-update'
					onClick={() => setHandlesByBrand({ 1: ['h1'] })}>
					Simulate update
				</button>
				<button
					data-testid='simulate-last-handle-remove'
					onClick={() => setHandlesByBrand({})}>
					Simulate remove all
				</button>
			</div>
		);
	},
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	socialsData: [],
	handlesByBrand: { 1: ['h1'] },
	setHandlesByBrand: vi.fn(),
	setSocialItems: vi.fn(),
	allBrands: [],
	isEditMode: false,
	setPendingRemove: vi.fn(),
	isSetRemoveLastHandle: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerHandleSelector', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetHandlesByBrand = null;
		mockHasPermission.mockReturnValue(true);
	});

	describe('Rendering', () => {
		it('renders the "Add Handle" button', () => {
			render(<SchedulerHandleSelector {...defaultProps} />);
			expect(screen.getByText('Add Handle')).toBeInTheDocument();
		});

		it('renders the handle selector dropdown', () => {
			render(<SchedulerHandleSelector {...defaultProps} />);
			expect(screen.getByTestId('handle-selector-dropdown')).toBeInTheDocument();
		});
	});

	describe('Button disabled state', () => {
		it('disables the Add Handle button when hasPermission returns false', () => {
			mockHasPermission.mockReturnValue(false);
			render(<SchedulerHandleSelector {...defaultProps} />);
			expect(screen.getByTestId('add-handle-btn')).toBeDisabled();
		});

		it('disables the Add Handle button when isAllChecked is true', () => {
			render(<SchedulerHandleSelector {...defaultProps} isAllChecked={true} />);
			expect(screen.getByTestId('add-handle-btn')).toBeDisabled();
		});

		it('enables the Add Handle button when has permission and isAllChecked is false', () => {
			render(<SchedulerHandleSelector {...defaultProps} isAllChecked={false} />);
			expect(screen.getByTestId('add-handle-btn')).not.toBeDisabled();
		});
	});

	describe('Tooltip', () => {
		it('renders tooltip with d-block class when isAllChecked is true', () => {
			render(<SchedulerHandleSelector {...defaultProps} isAllChecked={true} />);
			expect(screen.getByTestId('tooltip').className).toContain('d-block');
		});

		it('renders tooltip with d-none class when isAllChecked is false', () => {
			render(<SchedulerHandleSelector {...defaultProps} isAllChecked={false} />);
			expect(screen.getByTestId('tooltip').className).toContain('d-none');
		});

		it('tooltip title mentions handles are in use when isAllChecked', () => {
			render(<SchedulerHandleSelector {...defaultProps} isAllChecked={true} />);
			expect(screen.getByTestId('tooltip').title).toContain('All handles are in use');
		});
	});

	describe('Handle update logic', () => {
		it('calls setHandlesByBrand with updated handles when handles change', () => {
			const setHandlesByBrand = vi.fn();
			render(
				<SchedulerHandleSelector {...defaultProps} setHandlesByBrand={setHandlesByBrand} />,
			);
			fireEvent.click(screen.getByTestId('simulate-handle-update'));
			expect(setHandlesByBrand).toHaveBeenCalledWith({ 1: ['h1'] });
		});

		it('triggers setPendingRemove when last handle is removed in create mode', () => {
			const setPendingRemove = vi.fn();
			const isSetRemoveLastHandle = vi.fn();
			render(
				<SchedulerHandleSelector
					{...defaultProps}
					handlesByBrand={{ 1: ['h1'] }} // exactly one brand
					isEditMode={false}
					setPendingRemove={setPendingRemove}
					isSetRemoveLastHandle={isSetRemoveLastHandle}
				/>,
			);
			// Simulates removing all handles (empty updated = last item removed)
			fireEvent.click(screen.getByTestId('simulate-last-handle-remove'));
			expect(setPendingRemove).toHaveBeenCalledWith({ socialItems: [], handlesByBrand: {} });
			expect(isSetRemoveLastHandle).toHaveBeenCalledWith(true);
		});

		it('does NOT trigger setPendingRemove in edit mode even when last handle is removed', () => {
			const setPendingRemove = vi.fn();
			const isSetRemoveLastHandle = vi.fn();
			render(
				<SchedulerHandleSelector
					{...defaultProps}
					handlesByBrand={{ 1: ['h1'] }}
					isEditMode={true}
					setPendingRemove={setPendingRemove}
					isSetRemoveLastHandle={isSetRemoveLastHandle}
				/>,
			);
			fireEvent.click(screen.getByTestId('simulate-last-handle-remove'));
			expect(setPendingRemove).not.toHaveBeenCalled();
			expect(isSetRemoveLastHandle).not.toHaveBeenCalled();
		});
	});
});
