import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import PostDeleteModal from '../PostDeleteModal';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	deleteVideoAPI: vi.fn(),
}));

// ─── Analytics mocks ──────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setIsOpen?: (v: boolean) => void;
		titleId?: string;
		isCentered?: boolean;
		isAnimation?: boolean;
	}) => (isOpen ? <div data-testid='modal'>{children}</div> : null),
	ModalBody: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
	ModalHeader: ({
		children,
		setIsOpen,
	}: {
		children: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
		className?: string;
	}) => <div data-testid='modal-header'>{children}</div>,
	ModalTitle: ({
		children,
		tag,
		id,
		className,
	}: {
		children: React.ReactNode;
		tag?: string;
		id?: string;
		className?: string;
	}) => <h4 data-testid='modal-title'>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		color,
		isLink,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
		isLink?: boolean;
		type?: string;
	}) => {
		const label = Array.isArray(children)
			? children
					.filter((c: any) => typeof c === 'string')
					.join('')
					.trim() || 'btn'
			: typeof children === 'string'
				? children.trim()
				: 'btn';
		return (
			<button data-testid={`button-${label}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color }: { color?: string; isSmall?: boolean; inButton?: boolean }) => (
		<span data-testid='spinner' />
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteVideoAPI } from '@lib/api/loop';

const mockDeleteVideoAPI = deleteVideoAPI as ReturnType<typeof vi.fn>;

const defaultProps = {
	groupId: 'group-1',
	postId: 'post-1',
	postName: 'test-post',
	isOpen: true,
	setIsOpen: vi.fn(),
	onSuccess: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('PostDeleteModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders modal when isOpen is true', () => {
			render(<PostDeleteModal {...defaultProps} />);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render modal when isOpen is false', () => {
			render(<PostDeleteModal {...defaultProps} isOpen={false} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('renders modal title text', () => {
			render(<PostDeleteModal {...defaultProps} />);
			expect(
				screen.getByText('Are you sure you want to delete this post?'),
			).toBeInTheDocument();
		});

		it('renders warning message in modal body', () => {
			render(<PostDeleteModal {...defaultProps} />);
			expect(
				screen.getByText(
					'This action will permanently remove the post and cannot be undone.',
				),
			).toBeInTheDocument();
		});

		it('renders Cancel button', () => {
			render(<PostDeleteModal {...defaultProps} />);
			expect(screen.getByTestId('button-Cancel')).toBeInTheDocument();
		});

		it('renders Delete button', () => {
			render(<PostDeleteModal {...defaultProps} />);
			expect(screen.getByTestId('button-Delete')).toBeInTheDocument();
		});
	});

	// ─── Cancel action ────────────────────────────────────────────────────────
	describe('Cancel action', () => {
		it('calls setIsOpen(false) when Cancel is clicked', () => {
			const mockSetIsOpen = vi.fn();
			render(<PostDeleteModal {...defaultProps} setIsOpen={mockSetIsOpen} />);
			fireEvent.click(screen.getByTestId('button-Cancel'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Delete action ────────────────────────────────────────────────────────
	describe('Delete action', () => {
		it('calls deleteVideoAPI with correct payload when Delete is clicked', async () => {
			mockDeleteVideoAPI.mockResolvedValue({ code: 200 });
			render(<PostDeleteModal {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Delete'));
			});
			expect(mockDeleteVideoAPI).toHaveBeenCalledWith({
				chat_id: 'group-1',
				conversation_id: 'post-1',
			});
		});

		it('calls onSuccess callback after successful deletion', async () => {
			const mockOnSuccess = vi.fn();
			mockDeleteVideoAPI.mockResolvedValue({ code: 200 });
			render(<PostDeleteModal {...defaultProps} onSuccess={mockOnSuccess} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Delete'));
			});
			expect(mockOnSuccess).toHaveBeenCalled();
		});

		it('tracks PostDeleted event after successful deletion', async () => {
			mockDeleteVideoAPI.mockResolvedValue({ code: 200 });
			render(<PostDeleteModal {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Delete'));
			});
			expect(mockTrack).toHaveBeenCalledWith('PostDeleted', {
				post_name: 'test-post',
				post_id: 'post-1',
			});
		});

		it('shows spinner while deleting', () => {
			mockDeleteVideoAPI.mockReturnValue(new Promise(() => {}));
			render(<PostDeleteModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete'));
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('disables buttons while deleting', () => {
			mockDeleteVideoAPI.mockReturnValue(new Promise(() => {}));
			render(<PostDeleteModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete'));
			expect(screen.getByTestId('button-Cancel')).toBeDisabled();
			expect(screen.getByTestId('button-Delete')).toBeDisabled();
		});

		it('does not call onSuccess when API returns non-200 code', async () => {
			const mockOnSuccess = vi.fn();
			mockDeleteVideoAPI.mockResolvedValue({ code: 400 });
			render(<PostDeleteModal {...defaultProps} onSuccess={mockOnSuccess} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Delete'));
			});
			expect(mockOnSuccess).not.toHaveBeenCalled();
		});
	});
});
