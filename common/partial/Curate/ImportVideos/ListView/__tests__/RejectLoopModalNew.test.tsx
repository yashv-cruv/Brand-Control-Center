import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import RejectLoopModalNew from '../RejectLoopModalNew';

// ─── Modal mocks ──────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({ children, isOpen }: { children: React.ReactNode; isOpen?: boolean }) =>
		isOpen ? <div data-testid='modal'>{children}</div> : null,
	ModalBody: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
	ModalHeader: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-header'>{children}</div>
	),
	ModalTitle: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-title'>{children}</div>
	),
}));

// ─── Button mock ──────────────────────────────────────────────────────────────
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
		<button onClick={onClick} disabled={!!isDisable}>
			{children}
		</button>
	),
}));

// ─── Spinner mock ─────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

// ─── Checks mock ─────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		label,
		checked,
		onChange,
		id,
	}: {
		label?: string;
		checked?: boolean;
		onChange?: React.ChangeEventHandler<HTMLInputElement>;
		id?: string;
	}) => (
		<input
			type='checkbox'
			id={id}
			aria-label={label}
			checked={checked}
			onChange={onChange}
			data-testid={`check-${label}`}
		/>
	),
}));

// ─── sanitizeInput mock ───────────────────────────────────────────────────────
vi.mock('@components/bootstrap/utils', () => ({
	__esModule: true,
	sanitizeInput: (val: string) => val,
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
vi.mock('next/router', () => ({
	__esModule: true,
	useRouter: vi.fn(),
}));

// ─── Context mocks ────────────────────────────────────────────────────────────
vi.mock('../../../Context', () => ({
	__esModule: true,
	useCurateActivityTimeline: vi.fn(),
}));

vi.mock('../../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

import { useRouter } from 'next/router';
import { useCurateActivityTimeline } from '../../../Context';
import { useCurateActivity } from '../../../Context/Activity';

const mockUseRouter = useRouter as ReturnType<typeof vi.fn>;
const mockUseCurateActivityTimeline = useCurateActivityTimeline as ReturnType<typeof vi.fn>;
const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockSetIsOpen = vi.fn();
const mockOnSubmit = vi.fn();
const mockOnSuccess = vi.fn();
const mockOnFailure = vi.fn();
const mockReviewVideosGridView = vi.fn();
const mockHandleVideoReview = vi.fn();
const mockSetSelectedReasons = vi.fn();

const defaultProps = {
	isOpen: true,
	setIsOpen: mockSetIsOpen,
	loopId: 'loop-1',
	selectedVideos: ['vid-1'],
	onSuccess: mockOnSuccess,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('RejectLoopModalNew', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseRouter.mockReturnValue({ query: {} });
		mockUseCurateActivityTimeline.mockReturnValue({
			reviewVideosGridView: mockReviewVideosGridView,
		});
		mockUseCurateActivity.mockReturnValue({
			handleVideoReview: mockHandleVideoReview,
			setSelectedReasons: mockSetSelectedReasons,
			selectedReasons: new Set<string>(),
		});
	});

	// ─── Rendering ──────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders "Reject reasons" title when isOpen is true', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByText('Reject reasons')).toBeInTheDocument();
		});

		it('renders all 13 reason checkboxes', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getAllByRole('checkbox')).toHaveLength(13);
		});

		it('renders the "Other" checkbox', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByTestId('check-Other')).toBeInTheDocument();
		});

		it('does not render modal content when isOpen is false', () => {
			render(<RejectLoopModalNew {...defaultProps} isOpen={false} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('renders Cancel and Submit buttons', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByText('Cancel')).toBeInTheDocument();
			expect(screen.getByText('Submit')).toBeInTheDocument();
		});
	});

	// ─── Submit button state ─────────────────────────────────────────────────────
	describe('Submit button disabled state', () => {
		it('is disabled when selectedReasons is empty', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByText('Submit').closest('button')).toBeDisabled();
		});

		it('is enabled when at least one reason is selected', () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(["The hook isn't engaging."]),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByText('Submit').closest('button')).not.toBeDisabled();
		});

		it('is disabled when isLoading is true even if a reason is selected', () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Other']),
			});
			render(<RejectLoopModalNew {...defaultProps} isLoading={true} />);
			expect(screen.getByText('Submit').closest('button')).toBeDisabled();
		});

		it('shows spinner in submit button when isLoading is true', () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Other']),
			});
			render(<RejectLoopModalNew {...defaultProps} isLoading={true} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Cancel button ──────────────────────────────────────────────────────────
	describe('Cancel button', () => {
		it('calls setIsOpen(false) when Cancel is clicked', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			fireEvent.click(screen.getByText('Cancel'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Other reason text input ─────────────────────────────────────────────────
	describe('Other reason text input', () => {
		it('does NOT show text input when "Other" is not selected', () => {
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.queryByPlaceholderText('Enter reason')).not.toBeInTheDocument();
		});

		it('shows text input when "Other" is selected in selectedReasons', () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Other']),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			expect(screen.getByPlaceholderText('Enter reason')).toBeInTheDocument();
		});
	});

	// ─── handleSubmit — onSubmit provided ───────────────────────────────────────
	describe('handleSubmit with onSubmit prop', () => {
		it('calls onSubmit with the joined reason string', async () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(["The hook isn't engaging."]),
			});
			render(<RejectLoopModalNew {...defaultProps} onSubmit={mockOnSubmit} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() =>
				expect(mockOnSubmit).toHaveBeenCalledWith("The hook isn't engaging."),
			);
		});

		it('calls setIsOpen(false) after onSubmit', async () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Lacks proper context.']),
			});
			render(<RejectLoopModalNew {...defaultProps} onSubmit={mockOnSubmit} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockSetIsOpen).toHaveBeenCalledWith(false));
		});

		it('does NOT call reviewVideosGridView when onSubmit is provided', async () => {
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Lacks proper context.']),
			});
			render(<RejectLoopModalNew {...defaultProps} onSubmit={mockOnSubmit} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockOnSubmit).toHaveBeenCalledOnce());
			expect(mockReviewVideosGridView).not.toHaveBeenCalled();
		});
	});

	// ─── handleSubmit — grid view ────────────────────────────────────────────────
	describe('handleSubmit in grid view (no onSubmit)', () => {
		it('calls reviewVideosGridView when view==="grid"', async () => {
			mockUseRouter.mockReturnValue({ query: { view: 'grid' } });
			mockReviewVideosGridView.mockResolvedValue(undefined);
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Abrupt cut towards the end of the clip.']),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockReviewVideosGridView).toHaveBeenCalledOnce());
		});

		it('does NOT call handleVideoReview when view==="grid"', async () => {
			mockUseRouter.mockReturnValue({ query: { view: 'grid' } });
			mockReviewVideosGridView.mockResolvedValue(undefined);
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Lacks proper context.']),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockReviewVideosGridView).toHaveBeenCalledOnce());
			expect(mockHandleVideoReview).not.toHaveBeenCalled();
		});
	});

	// ─── handleSubmit — list view ────────────────────────────────────────────────
	describe('handleSubmit in list view (no onSubmit, no grid view)', () => {
		it('calls handleVideoReview when view is not "grid"', async () => {
			mockHandleVideoReview.mockResolvedValue(undefined);
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Lacks proper context.']),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockHandleVideoReview).toHaveBeenCalledOnce());
		});

		it('does NOT call reviewVideosGridView when view is not "grid"', async () => {
			mockHandleVideoReview.mockResolvedValue(undefined);
			mockUseCurateActivity.mockReturnValue({
				handleVideoReview: mockHandleVideoReview,
				setSelectedReasons: mockSetSelectedReasons,
				selectedReasons: new Set(['Lacks proper context.']),
			});
			render(<RejectLoopModalNew {...defaultProps} />);
			fireEvent.click(screen.getByText('Submit'));
			await waitFor(() => expect(mockHandleVideoReview).toHaveBeenCalledOnce());
			expect(mockReviewVideosGridView).not.toHaveBeenCalled();
		});
	});

	// ─── State reset on modal close ──────────────────────────────────────────────
	describe('State reset when modal closes', () => {
		it('calls setSelectedReasons when isOpen transitions to false', () => {
			const { rerender } = render(<RejectLoopModalNew {...defaultProps} isOpen={true} />);
			rerender(<RejectLoopModalNew {...defaultProps} isOpen={false} />);
			expect(mockSetSelectedReasons).toHaveBeenCalled();
		});
	});
});
