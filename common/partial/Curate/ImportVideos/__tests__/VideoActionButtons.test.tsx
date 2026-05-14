import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { VideoActionButtons } from '../VideoActionButtons';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
	}) => (
		<button onClick={onClick} disabled={isDisable} data-color={color ?? ''}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ isSmall, className }: { isSmall?: boolean; className?: string }) => (
		<span data-testid='spinner' data-small={String(!!isSmall)} className={className} />
	),
}));

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockOnApprove = vi.fn();
const mockOnPostNow = vi.fn();
const mockOnMove = vi.fn();
const mockOnSchedule = vi.fn();
const mockOnCancelSchedule = vi.fn();
const mockOnReject = vi.fn();
const mockOnRestore = vi.fn();

const defaultProps = {
	selectedVideosCount: 1,
	reviewLoading: false,
	onApprove: mockOnApprove,
	onPostNow: mockOnPostNow,
	onMove: mockOnMove,
	onSchedule: mockOnSchedule,
	onCancelSchedule: mockOnCancelSchedule,
	onReject: mockOnReject,
	onRestore: mockOnRestore,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('VideoActionButtons', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Pending status ────────────────────────────────────────────────────────
	describe('status: pending', () => {
		it('renders Approve button', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			expect(screen.getByText('Approve')).toBeInTheDocument();
		});

		it('renders Move button by default', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			expect(screen.getByText('Move')).toBeInTheDocument();
		});

		it('renders Schedule button by default', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			expect(screen.getByText('Schedule')).toBeInTheDocument();
		});

		it('renders Reject button', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			expect(screen.getByText('Reject')).toBeInTheDocument();
		});

		it('renders all four buttons together', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			expect(screen.getAllByRole('button')).toHaveLength(4);
		});

		it('disables Approve when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Approve').closest('button')).toBeDisabled();
		});

		it('enables Approve when selectedVideosCount is greater than 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={2} />,
			);
			expect(screen.getByText('Approve').closest('button')).not.toBeDisabled();
		});

		it('disables Approve when reviewLoading is true', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' reviewLoading={true} />);
			expect(screen.getByText('Approve').closest('button')).toBeDisabled();
		});

		it('shows a spinner inside Approve when reviewLoading is true', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' reviewLoading={true} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not show a spinner when reviewLoading is false', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' reviewLoading={false} />);
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('disables Move when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Move').closest('button')).toBeDisabled();
		});

		it('enables Move when selectedVideosCount is greater than 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={1} />,
			);
			expect(screen.getByText('Move').closest('button')).not.toBeDisabled();
		});

		it('disables Schedule when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Schedule').closest('button')).toBeDisabled();
		});

		it('disables Reject when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Reject').closest('button')).toBeDisabled();
		});

		it('calls onApprove when Approve is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			fireEvent.click(screen.getByText('Approve'));
			expect(mockOnApprove).toHaveBeenCalledOnce();
		});

		it('calls onMove when Move is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			fireEvent.click(screen.getByText('Move'));
			expect(mockOnMove).toHaveBeenCalledOnce();
		});

		it('calls onSchedule when Schedule is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			fireEvent.click(screen.getByText('Schedule'));
			expect(mockOnSchedule).toHaveBeenCalledOnce();
		});

		it('calls onReject when Reject is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' />);
			fireEvent.click(screen.getByText('Reject'));
			expect(mockOnReject).toHaveBeenCalledOnce();
		});

		it('hides Move button when showMoveButton is false', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' showMoveButton={false} />,
			);
			expect(screen.queryByText('Move')).not.toBeInTheDocument();
		});

		it('hides Schedule button when showScheduleButton is false', () => {
			render(
				<VideoActionButtons
					{...defaultProps}
					status='pending'
					showScheduleButton={false}
				/>,
			);
			expect(screen.queryByText('Schedule')).not.toBeInTheDocument();
		});

		it('shows Move button when showMoveButton is explicitly true', () => {
			render(<VideoActionButtons {...defaultProps} status='pending' showMoveButton={true} />);
			expect(screen.getByText('Move')).toBeInTheDocument();
		});

		it('shows Schedule button when showScheduleButton is explicitly true', () => {
			render(
				<VideoActionButtons {...defaultProps} status='pending' showScheduleButton={true} />,
			);
			expect(screen.getByText('Schedule')).toBeInTheDocument();
		});

		it('renders only Approve and Reject when both showMoveButton and showScheduleButton are false', () => {
			render(
				<VideoActionButtons
					{...defaultProps}
					status='pending'
					showMoveButton={false}
					showScheduleButton={false}
				/>,
			);
			expect(screen.getAllByRole('button')).toHaveLength(2);
			expect(screen.getByText('Approve')).toBeInTheDocument();
			expect(screen.getByText('Reject')).toBeInTheDocument();
		});
	});

	// ─── Scheduled status ─────────────────────────────────────────────────────
	describe('status: scheduled', () => {
		it('renders Post Now button', () => {
			render(<VideoActionButtons {...defaultProps} status='scheduled' />);
			expect(screen.getByText('Post Now')).toBeInTheDocument();
		});

		it('renders Cancel Scheduled Post button', () => {
			render(<VideoActionButtons {...defaultProps} status='scheduled' />);
			expect(screen.getByText('Cancel Scheduled Post')).toBeInTheDocument();
		});

		it('does not render Approve, Move, Schedule, or Reject buttons', () => {
			render(<VideoActionButtons {...defaultProps} status='scheduled' />);
			expect(screen.queryByText('Approve')).not.toBeInTheDocument();
			expect(screen.queryByText('Move')).not.toBeInTheDocument();
			expect(screen.queryByText('Schedule')).not.toBeInTheDocument();
			expect(screen.queryByText('Reject')).not.toBeInTheDocument();
		});

		it('disables Post Now when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='scheduled' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Post Now').closest('button')).toBeDisabled();
		});

		it('enables Post Now when selectedVideosCount is greater than 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='scheduled' selectedVideosCount={1} />,
			);
			expect(screen.getByText('Post Now').closest('button')).not.toBeDisabled();
		});

		it('disables Cancel Scheduled Post when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='scheduled' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Cancel Scheduled Post').closest('button')).toBeDisabled();
		});

		it('enables Cancel Scheduled Post when selectedVideosCount is greater than 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='scheduled' selectedVideosCount={2} />,
			);
			expect(screen.getByText('Cancel Scheduled Post').closest('button')).not.toBeDisabled();
		});

		it('calls onPostNow when Post Now is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='scheduled' />);
			fireEvent.click(screen.getByText('Post Now'));
			expect(mockOnPostNow).toHaveBeenCalledOnce();
		});

		it('calls onCancelSchedule when Cancel Scheduled Post is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='scheduled' />);
			fireEvent.click(screen.getByText('Cancel Scheduled Post'));
			expect(mockOnCancelSchedule).toHaveBeenCalledOnce();
		});
	});

	// ─── Rejected status ──────────────────────────────────────────────────────
	describe('status: rejected', () => {
		it('renders Restore button', () => {
			render(<VideoActionButtons {...defaultProps} status='rejected' />);
			expect(screen.getByText('Restore')).toBeInTheDocument();
		});

		it('does not render Approve, Move, Schedule, Reject, or Post Now buttons', () => {
			render(<VideoActionButtons {...defaultProps} status='rejected' />);
			expect(screen.queryByText('Approve')).not.toBeInTheDocument();
			expect(screen.queryByText('Move')).not.toBeInTheDocument();
			expect(screen.queryByText('Schedule')).not.toBeInTheDocument();
			expect(screen.queryByText('Reject')).not.toBeInTheDocument();
			expect(screen.queryByText('Post Now')).not.toBeInTheDocument();
		});

		it('disables Restore when selectedVideosCount is 0', () => {
			render(
				<VideoActionButtons {...defaultProps} status='rejected' selectedVideosCount={0} />,
			);
			expect(screen.getByText('Restore').closest('button')).toBeDisabled();
		});

		it('disables Restore when reviewLoading is true', () => {
			render(<VideoActionButtons {...defaultProps} status='rejected' reviewLoading={true} />);
			expect(screen.getByText('Restore').closest('button')).toBeDisabled();
		});

		it('disables Restore when both selectedVideosCount is 0 and reviewLoading is true', () => {
			render(
				<VideoActionButtons
					{...defaultProps}
					status='rejected'
					selectedVideosCount={0}
					reviewLoading={true}
				/>,
			);
			expect(screen.getByText('Restore').closest('button')).toBeDisabled();
		});

		it('enables Restore when selectedVideosCount is greater than 0 and not loading', () => {
			render(
				<VideoActionButtons
					{...defaultProps}
					status='rejected'
					selectedVideosCount={2}
					reviewLoading={false}
				/>,
			);
			expect(screen.getByText('Restore').closest('button')).not.toBeDisabled();
		});

		it('shows a spinner inside Restore when reviewLoading is true', () => {
			render(<VideoActionButtons {...defaultProps} status='rejected' reviewLoading={true} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not show a spinner when reviewLoading is false', () => {
			render(
				<VideoActionButtons {...defaultProps} status='rejected' reviewLoading={false} />,
			);
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('calls onRestore when Restore is clicked', () => {
			render(<VideoActionButtons {...defaultProps} status='rejected' />);
			fireEvent.click(screen.getByText('Restore'));
			expect(mockOnRestore).toHaveBeenCalledOnce();
		});
	});

	// ─── Unknown / unsupported status ─────────────────────────────────────────
	describe('unknown or unsupported status', () => {
		it('renders nothing for an unrecognised status value', () => {
			const { container } = render(
				<VideoActionButtons {...defaultProps} status='approved' />,
			);
			expect(container).toBeEmptyDOMElement();
		});

		it('renders nothing for an empty string status', () => {
			const { container } = render(<VideoActionButtons {...defaultProps} status='' />);
			expect(container).toBeEmptyDOMElement();
		});
	});
});
