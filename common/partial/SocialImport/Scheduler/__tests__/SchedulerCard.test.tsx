import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import SchedulerCard from '../SchedulerCard';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		className?: string;
	}) => (
		<button onClick={onClick} disabled={isDisable} className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		id,
		checked,
		onChange,
		disabled,
		type,
	}: {
		id?: string;
		checked?: boolean;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
		type?: string;
	}) => (
		<input
			id={id}
			data-testid={`check-${id}`}
			type={type === 'switch' ? 'checkbox' : (type ?? 'checkbox')}
			checked={checked ?? false}
			onChange={onChange ?? (() => {})}
			disabled={disabled}
		/>
	),
	ChecksGroup: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	id: 'scheduler-1',
	title: 'Test Scheduler',
	enabled: true,
	frequencyLabel: 'Daily',
	timeLabel: '10:00 AM IST',
	communityGroupLabel: '2 Communities, 3 Groups',
	descriptionLabel: 'RSS Feed',
	isEditLoading: false,
	onToggle: vi.fn(),
	onEdit: vi.fn(),
	onDelete: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering', () => {
		it('renders the scheduler title', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.getByText('Test Scheduler')).toBeInTheDocument();
		});

		it('renders the frequency badge', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.getByText('Daily')).toBeInTheDocument();
		});

		it('renders the time badge', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.getByText('10:00 AM IST')).toBeInTheDocument();
		});

		it('renders the community/group badge', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.getByText('2 Communities, 3 Groups')).toBeInTheDocument();
		});

		it('renders the description badge', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.getByText('RSS Feed')).toBeInTheDocument();
		});

		it('does not render frequency badge when frequencyLabel is empty', () => {
			render(<SchedulerCard {...defaultProps} frequencyLabel='' />);
			expect(screen.queryByText('Daily')).not.toBeInTheDocument();
		});

		it('does not render time badge when timeLabel is empty', () => {
			render(<SchedulerCard {...defaultProps} timeLabel='' />);
			expect(screen.queryByText('10:00 AM IST')).not.toBeInTheDocument();
		});

		it('does not render community badge when communityGroupLabel is empty', () => {
			render(<SchedulerCard {...defaultProps} communityGroupLabel='' />);
			expect(screen.queryByText('2 Communities, 3 Groups')).not.toBeInTheDocument();
		});

		it('does not render description badge when descriptionLabel is empty', () => {
			render(<SchedulerCard {...defaultProps} descriptionLabel='' />);
			expect(screen.queryByText('RSS Feed')).not.toBeInTheDocument();
		});

		it('renders the toggle as checked when enabled is true', () => {
			render(<SchedulerCard {...defaultProps} enabled={true} />);
			expect(screen.getByTestId('check-scheduler-1')).toBeChecked();
		});

		it('renders the toggle as unchecked when enabled is false', () => {
			render(<SchedulerCard {...defaultProps} enabled={false} />);
			expect(screen.getByTestId('check-scheduler-1')).not.toBeChecked();
		});
	});

	describe('Direct import source badge', () => {
		it('shows the source label badge when importSource is direct_import', () => {
			render(
				<SchedulerCard
					{...defaultProps}
					importSource='direct_import'
					source='uploads_rss'
				/>,
			);
			expect(screen.getByText('rss')).toBeInTheDocument();
		});

		it('shows xml source label for uploads_xml', () => {
			render(
				<SchedulerCard
					{...defaultProps}
					importSource='direct_import'
					source='uploads_xml'
				/>,
			);
			expect(screen.getByText('xml')).toBeInTheDocument();
		});

		it('does not show source badge when importSource is not direct_import', () => {
			render(
				<SchedulerCard
					{...defaultProps}
					importSource='social_import'
					source='uploads_rss'
				/>,
			);
			expect(screen.queryByText('rss')).not.toBeInTheDocument();
		});

		it('does not show source badge when importSource is not provided', () => {
			render(<SchedulerCard {...defaultProps} source='uploads_rss' />);
			expect(screen.queryByText('rss')).not.toBeInTheDocument();
		});
	});

	describe('Toggle interaction', () => {
		it('calls onToggle with true when toggle is clicked from unchecked state', () => {
			const onToggle = vi.fn();
			render(<SchedulerCard {...defaultProps} enabled={false} onToggle={onToggle} />);
			fireEvent.click(screen.getByTestId('check-scheduler-1'));
			expect(onToggle).toHaveBeenCalledWith(true);
		});

		it('calls onToggle with false when toggle is clicked from checked state', () => {
			const onToggle = vi.fn();
			render(<SchedulerCard {...defaultProps} enabled={true} onToggle={onToggle} />);
			fireEvent.click(screen.getByTestId('check-scheduler-1'));
			expect(onToggle).toHaveBeenCalledWith(false);
		});
	});

	describe('Hover behavior', () => {
		it('does not show edit and delete actions when card is not hovered', () => {
			render(<SchedulerCard {...defaultProps} />);
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
			expect(screen.queryByTestId('icon-Delete')).not.toBeInTheDocument();
		});

		it('shows edit and delete actions when card is hovered', () => {
			const { container } = render(<SchedulerCard {...defaultProps} />);
			fireEvent.mouseEnter(container.firstChild as HTMLElement);
			expect(screen.getByTestId('icon-Edit')).toBeInTheDocument();
			expect(screen.getByTestId('icon-Delete')).toBeInTheDocument();
		});

		it('hides edit and delete actions after mouse leaves the card', () => {
			const { container } = render(<SchedulerCard {...defaultProps} />);
			const card = container.firstChild as HTMLElement;
			fireEvent.mouseEnter(card);
			expect(screen.getByTestId('icon-Edit')).toBeInTheDocument();
			fireEvent.mouseLeave(card);
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
		});

		it('calls onEdit when the edit button is clicked while hovered', () => {
			const onEdit = vi.fn();
			const { container } = render(<SchedulerCard {...defaultProps} onEdit={onEdit} />);
			fireEvent.mouseEnter(container.firstChild as HTMLElement);
			const editButton = screen.getByTestId('icon-Edit').closest('button')!;
			fireEvent.click(editButton);
			expect(onEdit).toHaveBeenCalledTimes(1);
		});

		it('calls onDelete when the delete button is clicked while hovered', () => {
			const onDelete = vi.fn();
			const { container } = render(<SchedulerCard {...defaultProps} onDelete={onDelete} />);
			fireEvent.mouseEnter(container.firstChild as HTMLElement);
			const deleteButton = screen.getByTestId('icon-Delete').closest('button')!;
			fireEvent.click(deleteButton);
			expect(onDelete).toHaveBeenCalledTimes(1);
		});

		it('shows a spinner instead of the edit button when isEditLoading is true', () => {
			const { container } = render(<SchedulerCard {...defaultProps} isEditLoading={true} />);
			fireEvent.mouseEnter(container.firstChild as HTMLElement);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
		});

		it('still shows delete action when isEditLoading is true', () => {
			const { container } = render(<SchedulerCard {...defaultProps} isEditLoading={true} />);
			fireEvent.mouseEnter(container.firstChild as HTMLElement);
			expect(screen.getByTestId('icon-Delete')).toBeInTheDocument();
		});
	});
});
