import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { hasPermission } from '@common/function/permissionUtils';
import SchedulerHeader from '../SchedulerHeader';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
	}) => (
		<button data-testid='add-scheduler-btn' onClick={onClick} disabled={isDisable}>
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

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerHeader', () => {
	const onAddScheduler = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
	});

	describe('Rendering', () => {
		it('renders the "Manage Schedulers" title', () => {
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={onAddScheduler} />);
			expect(screen.getByText('Manage Schedulers')).toBeInTheDocument();
		});

		it('renders the "Add Scheduler" button', () => {
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={onAddScheduler} />);
			expect(screen.getByText('Add Scheduler')).toBeInTheDocument();
		});
	});

	describe('Button disabled state', () => {
		it('disables button when schedulersLength is 1', () => {
			render(<SchedulerHeader schedulersLength={1} onAddScheduler={onAddScheduler} />);
			expect(screen.getByTestId('add-scheduler-btn')).toBeDisabled();
		});

		it('enables button when schedulersLength > 1 and has permission', () => {
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={onAddScheduler} />);
			expect(screen.getByTestId('add-scheduler-btn')).not.toBeDisabled();
		});

		it('disables button when hasPermission returns false', () => {
			mockHasPermission.mockReturnValue(false);
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={onAddScheduler} />);
			expect(screen.getByTestId('add-scheduler-btn')).toBeDisabled();
		});

		it('disables button when isAllChecked is true', () => {
			render(
				<SchedulerHeader
					schedulersLength={2}
					isAllChecked={true}
					onAddScheduler={onAddScheduler}
				/>,
			);
			expect(screen.getByTestId('add-scheduler-btn')).toBeDisabled();
		});

		it('disables button when both schedulersLength is 1 and isAllChecked is true', () => {
			render(
				<SchedulerHeader
					schedulersLength={1}
					isAllChecked={true}
					onAddScheduler={onAddScheduler}
				/>,
			);
			expect(screen.getByTestId('add-scheduler-btn')).toBeDisabled();
		});
	});

	describe('Add Scheduler interaction', () => {
		it('calls onAddScheduler when the button is clicked', () => {
			const handler = vi.fn();
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={handler} />);
			fireEvent.click(screen.getByTestId('add-scheduler-btn'));
			expect(handler).toHaveBeenCalledTimes(1);
		});

		it('does not call onAddScheduler when button is disabled', () => {
			const handler = vi.fn();
			render(<SchedulerHeader schedulersLength={1} onAddScheduler={handler} />);
			fireEvent.click(screen.getByTestId('add-scheduler-btn'));
			expect(handler).not.toHaveBeenCalled();
		});
	});

	describe('Tooltip visibility', () => {
		it('renders tooltip with d-block class when isAllChecked is true', () => {
			render(
				<SchedulerHeader
					schedulersLength={2}
					isAllChecked={true}
					onAddScheduler={onAddScheduler}
				/>,
			);
			const tooltip = screen.getByTestId('tooltip');
			expect(tooltip.className).toContain('d-block');
		});

		it('renders tooltip with d-none class when isAllChecked is false', () => {
			render(
				<SchedulerHeader
					schedulersLength={2}
					isAllChecked={false}
					onAddScheduler={onAddScheduler}
				/>,
			);
			const tooltip = screen.getByTestId('tooltip');
			expect(tooltip.className).toContain('d-none');
		});

		it('renders tooltip with d-none class when isAllChecked is not provided', () => {
			render(<SchedulerHeader schedulersLength={2} onAddScheduler={onAddScheduler} />);
			const tooltip = screen.getByTestId('tooltip');
			expect(tooltip.className).toContain('d-none');
		});

		it('renders the correct tooltip title', () => {
			render(
				<SchedulerHeader
					schedulersLength={2}
					isAllChecked={true}
					onAddScheduler={onAddScheduler}
				/>,
			);
			expect(screen.getByTestId('tooltip').title).toContain('All handles are in use');
		});
	});
});
