import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AccordionRightHeader from '../AccordionRightHeader';

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		onClick,
		className,
		size,
	}: {
		icon?: string;
		onClick?: (e: React.MouseEvent) => void;
		className?: string;
		size?: string;
	}) => (
		<span
			data-testid={`icon-${icon}`}
			data-size={size}
			className={className}
			onClick={onClick}
		/>
	),
}));

// ─── Spinner mock ─────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ isSmall, className }: { isSmall?: boolean; className?: string }) => (
		<span data-testid='spinner' data-small={String(!!isSmall)} className={className} />
	),
}));

// ─── DropdownSocialComponent mock ─────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/DropdownSocialComponent', () => ({
	__esModule: true,
	default: ({ source }: { source?: string }) => (
		<div data-testid='dropdown-social' data-source={source} />
	),
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
vi.mock('../../../Context', () => ({
	__esModule: true,
	useCurateActivityTimeline: vi.fn(),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(),
}));

import { useCurateActivityTimeline } from '../../../Context';
import { useRudderEvents } from '@providers/useRudderAnalytics';

const mockUseCurateActivityTimeline = useCurateActivityTimeline as ReturnType<typeof vi.fn>;
const mockUseRudderEvents = useRudderEvents as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockOnToggle = vi.fn();
const mockOnRetry = vi.fn();
const mockTrack = vi.fn();

const makeItem = (overrides: Record<string, any> = {}) => ({
	task_id: 'task-1',
	status: 'completed',
	failed_handles: 0,
	source_brand: { brand_id: 1, name: 'Test Brand', logo: '', subdomain: 'test' },
	socials: [],
	video_source: 'url',
	task_name: 'uploads_file',
	name: 'test.mp4',
	source: 'local',
	...overrides,
});

const defaultProps = {
	item: makeItem(),
	status: 'pending',
	label: 'Direct Import',
	isFailed: false,
	isViewed: false,
	videosCount: 3,
	isOpen: false,
	onToggle: mockOnToggle,
	onRetry: mockOnRetry,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AccordionRightHeader', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivityTimeline.mockReturnValue({ retryLoading: {} });
		mockUseRudderEvents.mockReturnValue({ track: mockTrack });
	});

	// ─── Label badge ──────────────────────────────────────────────────────────
	describe('Label badge', () => {
		it('renders the label badge text', () => {
			render(<AccordionRightHeader {...defaultProps} label='Direct Import' />);
			expect(screen.getByText('Direct Import')).toBeInTheDocument();
		});

		it('renders Social Import label correctly', () => {
			render(<AccordionRightHeader {...defaultProps} label='Social Import' />);
			expect(screen.getByText('Social Import')).toBeInTheDocument();
		});

		it('renders Clip it label correctly', () => {
			render(<AccordionRightHeader {...defaultProps} label='Clip it' />);
			expect(screen.getByText('Clip it')).toBeInTheDocument();
		});
	});

	// ─── Processing status label ──────────────────────────────────────────────
	describe('Processing status label', () => {
		it('renders "Processing" text when status is "processing"', () => {
			render(<AccordionRightHeader {...defaultProps} status='processing' isFailed={false} />);
			expect(screen.getByText('Processing')).toBeInTheDocument();
		});

		it('renders Circle icon when status is "processing"', () => {
			render(<AccordionRightHeader {...defaultProps} status='processing' isFailed={false} />);
			expect(screen.getByTestId('icon-Circle')).toBeInTheDocument();
		});

		it('shows handles count for Social Import when processing', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					status='processing'
					label='Social Import'
					socialAccountsCount={5}
					isFailed={false}
				/>,
			);
			expect(screen.getByText('5 handles')).toBeInTheDocument();
		});

		it('does not show handles count for non-Social-Import labels when processing', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					status='processing'
					label='Direct Import'
					socialAccountsCount={5}
					isFailed={false}
				/>,
			);
			expect(screen.queryByText('5 handles')).not.toBeInTheDocument();
		});
	});

	// ─── Video count label (non-processing, non-failed) ──────────────────────
	describe('Video / Clips count label', () => {
		it('shows singular "Video" for Social Import when count is 1', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={1}
					status='pending'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/1 Video/)).toBeInTheDocument();
		});

		it('shows plural "Videos" for Social Import when count is more than 1', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={4}
					status='pending'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/4 Videos/)).toBeInTheDocument();
		});

		it('shows "Imported" suffix for Social Import with pending status', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={3}
					status='pending'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/Imported/)).toBeInTheDocument();
		});

		it('shows "Approved" suffix for Social Import with approved status', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={3}
					status='approved'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/Approved/)).toBeInTheDocument();
		});

		it('shows "Rejected" suffix for Social Import with rejected status', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={2}
					status='rejected'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/Rejected/)).toBeInTheDocument();
		});

		it('shows singular "Clip" for Clip it when count is 1', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Clip it'
					videosCount={1}
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/1 Clip/)).toBeInTheDocument();
		});

		it('shows plural "Clips" for Clip it when count is more than 1', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Clip it'
					videosCount={5}
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/5 Clips/)).toBeInTheDocument();
		});

		it('shows video count for Direct Import with pending status', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Direct Import'
					videosCount={2}
					status='pending'
					isFailed={false}
				/>,
			);
			expect(screen.getByText(/2 Videos/)).toBeInTheDocument();
		});

		it('does not show video count when isFailed is true', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					label='Social Import'
					videosCount={5}
					isFailed={true}
					item={makeItem({ status: 'failed', failed_handles: 0 })}
				/>,
			);
			expect(screen.queryByText(/5 Videos/)).not.toBeInTheDocument();
		});
	});

	// ─── Expand / collapse arrow icon ────────────────────────────────────────
	describe('Expand / collapse arrow icon', () => {
		it('shows KeyboardArrowDown when section is closed', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isOpen={false}
					isFailed={false}
					status='pending'
				/>,
			);
			expect(screen.getByTestId('icon-KeyboardArrowDown')).toBeInTheDocument();
		});

		it('shows KeyboardArrowUp when section is open', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isOpen={true}
					isFailed={false}
					status='pending'
				/>,
			);
			expect(screen.getByTestId('icon-KeyboardArrowUp')).toBeInTheDocument();
		});

		it('does not show arrow icons when isFailed is true', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isFailed={true}
					item={makeItem({ status: 'failed', failed_handles: 0 })}
				/>,
			);
			expect(screen.queryByTestId('icon-KeyboardArrowDown')).not.toBeInTheDocument();
			expect(screen.queryByTestId('icon-KeyboardArrowUp')).not.toBeInTheDocument();
		});

		it('does not show arrow icons when status is "processing"', () => {
			render(<AccordionRightHeader {...defaultProps} status='processing' isFailed={false} />);
			expect(screen.queryByTestId('icon-KeyboardArrowDown')).not.toBeInTheDocument();
			expect(screen.queryByTestId('icon-KeyboardArrowUp')).not.toBeInTheDocument();
		});
	});

	// ─── Failed state – Retry / Close ─────────────────────────────────────────
	describe('Failed state – Retry and Close', () => {
		const failedProps = {
			...defaultProps,
			isFailed: true,
			item: makeItem({ status: 'failed', failed_handles: 0 }),
		};

		it('shows "Retry" text when isFailed is true', () => {
			render(<AccordionRightHeader {...failedProps} />);
			expect(screen.getByText('Retry')).toBeInTheDocument();
		});

		it('shows refresh icon when not loading', () => {
			render(<AccordionRightHeader {...failedProps} />);
			expect(screen.getByTestId('icon-refresh')).toBeInTheDocument();
		});

		it('shows spinner instead of refresh icon when retryLoading is true for the item', () => {
			mockUseCurateActivityTimeline.mockReturnValue({
				retryLoading: { 'task-1': true },
			});
			render(<AccordionRightHeader {...failedProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
			expect(screen.queryByTestId('icon-refresh')).not.toBeInTheDocument();
		});

		it('calls onRetry when Retry text is clicked and not loading', () => {
			render(<AccordionRightHeader {...failedProps} />);
			fireEvent.click(screen.getByText('Retry'));
			expect(mockOnRetry).toHaveBeenCalledOnce();
		});

		it('does NOT call onRetry when retryLoading is true for the item', () => {
			mockUseCurateActivityTimeline.mockReturnValue({
				retryLoading: { 'task-1': true },
			});
			render(<AccordionRightHeader {...failedProps} />);
			fireEvent.click(screen.getByText('Retry'));
			expect(mockOnRetry).not.toHaveBeenCalled();
		});

		it('tracks RetryTaskClicked event when Retry is clicked', () => {
			render(<AccordionRightHeader {...failedProps} label='Direct Import' />);
			fireEvent.click(screen.getByText('Retry'));
			expect(mockTrack).toHaveBeenCalledWith(
				'RetryTaskClicked',
				expect.objectContaining({ task_id: 'task-1' }),
			);
		});

		it('shows close icon when isFailed is true', () => {
			render(<AccordionRightHeader {...failedProps} />);
			expect(screen.getByTestId('icon-close')).toBeInTheDocument();
		});

		it('calls onToggle when close icon is clicked', () => {
			render(<AccordionRightHeader {...failedProps} />);
			fireEvent.click(screen.getByTestId('icon-close'));
			expect(mockOnToggle).toHaveBeenCalledOnce();
		});

		it('does not call onRetry when close icon is clicked', () => {
			render(<AccordionRightHeader {...failedProps} />);
			fireEvent.click(screen.getByTestId('icon-close'));
			expect(mockOnRetry).not.toHaveBeenCalled();
		});
	});

	// ─── DropdownSocialComponent for failed handles ───────────────────────────
	describe('DropdownSocialComponent', () => {
		it('renders DropdownSocialComponent when item has failed handles', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isFailed={true}
					item={makeItem({
						status: 'failed',
						failed_handles: 3,
						socials: [{ status: 'failed', handle: '@test' }],
					})}
				/>,
			);
			expect(screen.getByTestId('dropdown-social')).toBeInTheDocument();
		});

		it('does not render DropdownSocialComponent when failed_handles is 0', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isFailed={true}
					item={makeItem({ status: 'failed', failed_handles: 0 })}
				/>,
			);
			expect(screen.queryByTestId('dropdown-social')).not.toBeInTheDocument();
		});

		it('does not render DropdownSocialComponent when item status is not failed', () => {
			render(
				<AccordionRightHeader
					{...defaultProps}
					isFailed={false}
					item={makeItem({ status: 'completed', failed_handles: 3 })}
				/>,
			);
			expect(screen.queryByTestId('dropdown-social')).not.toBeInTheDocument();
		});
	});
});
