import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import DiscardChangesModal from '../DiscardChangesModal';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		children,
	}: {
		isOpen: boolean;
		children?: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
		titleId?: string;
		isCentered?: boolean;
		isAnimation?: boolean;
	}) => (isOpen ? <div data-testid='modal'>{children}</div> : null),
	ModalHeader: ({
		children,
		setIsOpen,
	}: {
		children?: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
	}) => (
		<div data-testid='modal-header'>
			{children}
			{setIsOpen && (
				<button data-testid='modal-close' onClick={() => setIsOpen(false)}>
					X
				</button>
			)}
		</div>
	),
	ModalBody: ({ children }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
	ModalTitle: ({
		children,
		id,
		className,
	}: {
		children?: React.ReactNode;
		id?: string;
		className?: string;
	}) => <div data-testid='modal-title'>{children}</div>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		color?: string;
		isLink?: boolean;
	}) => (
		<button data-testid={`button-${children}`} onClick={onClick}>
			{children}
		</button>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('DiscardChangesModal', () => {
	const mockSetIsOpen = vi.fn();
	const mockSetSideModalState = vi.fn();

	const defaultProps = {
		setIsOpen: mockSetIsOpen,
		isOpen: true,
		setSideModalState: mockSetSideModalState,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders modal when isOpen is true', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render modal content when isOpen is false', () => {
			render(<DiscardChangesModal {...defaultProps} isOpen={false} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('renders "Discard changes?" title', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			expect(screen.getByText('Discard changes?')).toBeInTheDocument();
		});

		it('renders body warning text about discarding changes', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			expect(
				screen.getByText(
					'Are you sure you want to discard all changes? Selected members and selected communities will not be added.',
				),
			).toBeInTheDocument();
		});

		it('renders Cancel button', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			expect(screen.getByTestId('button-Cancel')).toBeInTheDocument();
		});

		it('renders Discard button', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			expect(screen.getByTestId('button-Discard')).toBeInTheDocument();
		});
	});

	// ─── Cancel action ────────────────────────────────────────────────────────
	describe('Cancel action', () => {
		it('calls setIsOpen(false) when Cancel is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Cancel'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});

		it('does not call setSideModalState when Cancel is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Cancel'));
			expect(mockSetSideModalState).not.toHaveBeenCalled();
		});
	});

	// ─── Discard action ───────────────────────────────────────────────────────
	describe('Discard action', () => {
		it('calls setIsOpen(false) when Discard is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Discard'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});

		it('calls setSideModalState(false) when Discard is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Discard'));
			expect(mockSetSideModalState).toHaveBeenCalledWith(false);
		});

		it('closes both modal and side modal when Discard is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Discard'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
			expect(mockSetSideModalState).toHaveBeenCalledWith(false);
		});
	});

	// ─── Modal header close ───────────────────────────────────────────────────
	describe('Modal header close button', () => {
		it('calls setIsOpen(false) when close button in header is clicked', () => {
			render(<DiscardChangesModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('modal-close'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});
	});
});
