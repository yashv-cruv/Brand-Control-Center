import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import SchedulePostModal from '../SchedulePostModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({ children, isOpen }: { children?: React.ReactNode; isOpen?: boolean }) =>
		isOpen ? <div data-testid='modal'>{children}</div> : null,
	ModalHeader: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='modal-header'>{children}</div>
	),
	ModalTitle: ({ children }: { children?: React.ReactNode }) => (
		<h4 data-testid='modal-title'>{children}</h4>
	),
	ModalBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		isLink,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		isLink?: boolean;
	}) => (
		<button
			data-testid={isLink ? 'cancel-btn' : 'submit-btn'}
			onClick={onClick}
			disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		id,
		type,
		value,
		onChange,
	}: {
		id?: string;
		type?: string;
		value?: string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	}) => (
		<input
			data-testid={`input-${id}`}
			id={id}
			type={type}
			value={value ?? ''}
			onChange={onChange ?? (() => {})}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		id,
		type,
		checked,
		onChange,
	}: {
		id?: string;
		type?: string;
		checked?: boolean | string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	}) => (
		<input
			data-testid={`check-${id}`}
			id={id}
			type={type === 'radio' ? 'radio' : 'checkbox'}
			checked={typeof checked === 'boolean' ? checked : false}
			onChange={onChange ?? (() => {})}
		/>
	),
}));

vi.mock('@components/bootstrap/Alert', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='schedule-alert'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/CustomSelect', () => ({
	__esModule: true,
	default: ({ placeholder }: { placeholder?: string }) => (
		<div data-testid='tz-select'>{placeholder}</div>
	),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@lib/api/scheduler', () => ({
	__esModule: true,
	bulkPostSchedulerAPI: vi.fn(() => Promise.resolve({ code: 200 })),
	bulkPatchSchedulerAPI: vi.fn(() => Promise.resolve({ code: 200 })),
}));

vi.mock('@common/data/timeUtils', () => ({
	__esModule: true,
	getCurrentTimeZoneOption: vi.fn(() => ({ value: 'UTC', label: 'UTC' })),
	TIME_ZONE: [{ value: 'UTC', label: 'UTC' }],
}));

vi.mock('@helpers/helpers', () => ({
	__esModule: true,
	convertToUTCISOString: vi.fn(() => new Date(Date.now() + 3600000 * 2).toISOString()),
	convertUTCToTimezone: vi.fn((iso: string) => iso),
	formatISOString: vi.fn(() => '2026-04-23T12:00'),
	formatScheduledPostDate: vi.fn(() => ({
		local: { date: 'Apr 23', time: '12:00 PM' },
		timeZone: { date: 'Apr 23', time: '12:00 PM', timeZone: 'UTC' },
	})),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	open: true,
	setOpen: vi.fn(),
	source: 'activity' as const,
	handleCancel: vi.fn(),
	handleProceed: vi.fn(),
	onResponse: vi.fn(),
	selectedVideoIds: ['v1', 'v2'],
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulePostModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Modal visibility', () => {
		it('renders the modal when open is true', () => {
			render(<SchedulePostModal {...defaultProps} open={true} />);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render the modal when open is false', () => {
			render(<SchedulePostModal {...defaultProps} open={false} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});
	});

	describe('Title and description', () => {
		it('renders "Schedule Post(s)" as the modal title', () => {
			render(<SchedulePostModal {...defaultProps} />);
			expect(screen.getByTestId('modal-title')).toHaveTextContent('Schedule Post(s)');
		});

		it('shows the activity source description', () => {
			render(<SchedulePostModal {...defaultProps} source='activity' />);
			expect(
				screen.getByText('Choose when you want this post(s) to go live.'),
			).toBeInTheDocument();
		});

		it('shows the clipitImport source description', () => {
			render(<SchedulePostModal {...defaultProps} source='clipitImport' />);
			expect(
				screen.getByText(
					'Choose how you want the content to be published once clips are generated.',
				),
			).toBeInTheDocument();
		});

		it('shows the uploadsImport source description', () => {
			render(<SchedulePostModal {...defaultProps} source='uploadsImport' />);
			expect(
				screen.getByText(
					"Choose how you want the content to be published once it's uploaded.",
				),
			).toBeInTheDocument();
		});
	});

	describe('Schedule type options', () => {
		it('shows schedule type radios for clipitImport source', () => {
			render(<SchedulePostModal {...defaultProps} source='clipitImport' />);
			expect(screen.getByText('Auto Publish')).toBeInTheDocument();
			expect(screen.getByText('Schedule')).toBeInTheDocument();
		});

		it('shows schedule type radios for uploadsImport source', () => {
			render(<SchedulePostModal {...defaultProps} source='uploadsImport' />);
			expect(screen.getByText('Auto Publish')).toBeInTheDocument();
			expect(screen.getByText('Schedule')).toBeInTheDocument();
		});

		it('does not show schedule type radios for activity source', () => {
			render(<SchedulePostModal {...defaultProps} source='activity' />);
			expect(screen.queryByText('Auto Publish')).not.toBeInTheDocument();
		});
	});

	describe('Date/time and timezone', () => {
		it('renders the datetime-local input when type is scheduled', () => {
			// Activity source defaults to 'scheduled' after useEffect on open
			render(<SchedulePostModal {...defaultProps} source='activity' />);
			expect(screen.getByTestId('input-scheduleDate')).toBeInTheDocument();
		});

		it('renders the timezone selector when type is scheduled', () => {
			render(<SchedulePostModal {...defaultProps} source='activity' />);
			expect(screen.getByTestId('tz-select')).toBeInTheDocument();
		});
	});

	describe('Reschedule checkbox', () => {
		it('shows the "already scheduled" checkbox for activity source when any video is already scheduled', () => {
			render(
				<SchedulePostModal
					{...defaultProps}
					source='activity'
					isAnySelectedVideoScheduled={true}
				/>,
			);
			expect(
				screen.getByText('Apply new time for posts that are already scheduled'),
			).toBeInTheDocument();
		});

		it('does not show the checkbox when no video is already scheduled', () => {
			render(
				<SchedulePostModal
					{...defaultProps}
					source='activity'
					isAnySelectedVideoScheduled={false}
				/>,
			);
			expect(
				screen.queryByText('Apply new time for posts that are already scheduled'),
			).not.toBeInTheDocument();
		});
	});

	describe('Footer buttons', () => {
		it('renders Cancel and submit buttons', () => {
			render(<SchedulePostModal {...defaultProps} />);
			expect(screen.getByTestId('cancel-btn')).toBeInTheDocument();
			expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
		});

		it('calls handleCancel when Cancel is clicked', () => {
			const handleCancel = vi.fn();
			render(<SchedulePostModal {...defaultProps} handleCancel={handleCancel} />);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(handleCancel).toHaveBeenCalled();
		});

		it('shows source-specific text on the submit button for activity source', () => {
			render(<SchedulePostModal {...defaultProps} source='activity' />);
			expect(screen.getByTestId('submit-btn')).toHaveTextContent('Schedule');
		});

		it('shows source-specific text on the submit button for reschedule source', () => {
			render(<SchedulePostModal {...defaultProps} source='reschedule' />);
			expect(screen.getByTestId('submit-btn')).toHaveTextContent('Reschedule');
		});

		it('shows source-specific text on the submit button for uploadsImport source', () => {
			render(<SchedulePostModal {...defaultProps} source='uploadsImport' />);
			expect(screen.getByTestId('submit-btn')).toHaveTextContent('Import & Schedule');
		});

		it('disables both buttons when isProcessing is true', () => {
			render(<SchedulePostModal {...defaultProps} isProcessing={true} />);
			expect(screen.getByTestId('cancel-btn')).toBeDisabled();
			expect(screen.getByTestId('submit-btn')).toBeDisabled();
		});

		it('shows spinner in submit button when isProcessing is true', () => {
			render(<SchedulePostModal {...defaultProps} isProcessing={true} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});
});
