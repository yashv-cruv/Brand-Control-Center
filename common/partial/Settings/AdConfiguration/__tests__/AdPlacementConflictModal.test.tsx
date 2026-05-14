import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import AdPlacementConflictModal, { ConflictType } from '../AdPlacementConflictModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => {
	const Modal = ({ children, isOpen }: { children?: React.ReactNode; isOpen: boolean }) =>
		isOpen ? <div data-testid='modal'>{children}</div> : null;

	return {
		__esModule: true,
		default: Modal,
		ModalBody: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='modal-body'>{children}</div>
		),
		ModalFooter: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='modal-footer'>{children}</div>
		),
		ModalHeader: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='modal-header'>{children}</div>
		),
		ModalTitle: ({ children }: { children?: React.ReactNode }) => (
			<h4 data-testid='modal-title'>{children}</h4>
		),
	};
});

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
		<button onClick={onClick}>{children}</button>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const renderModal = (conflictType: ConflictType, isOpen = true) => {
	const onClose = vi.fn();
	const onConfirm = vi.fn();

	render(
		<AdPlacementConflictModal
			isOpen={isOpen}
			conflictType={conflictType}
			onClose={onClose}
			onConfirm={onConfirm}
		/>,
	);

	return { onClose, onConfirm };
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AdPlacementConflictModal', () => {
	describe('Visibility', () => {
		it('renders modal when isOpen is true', () => {
			renderModal('placements', true);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render modal when isOpen is false', () => {
			renderModal('placements', false);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});
	});

	describe('Conflict type: placements', () => {
		it('renders correct title for placements conflict', () => {
			renderModal('placements');
			expect(screen.getByTestId('modal-title').textContent).toBe(
				'Placements Already Assigned',
			);
		});

		it('renders placements-specific warning message', () => {
			renderModal('placements');
			expect(
				screen.getByText(/selected placements are already assigned/i),
			).toBeInTheDocument();
		});

		it('renders "one preset at a time" emphasis for placements', () => {
			renderModal('placements');
			expect(screen.getByText('one preset at a time.')).toBeInTheDocument();
		});
	});

	describe('Conflict type: embeds', () => {
		it('renders correct title for embeds conflict', () => {
			renderModal('embeds');
			expect(screen.getByTestId('modal-title').textContent).toBe('Embeds Already Assigned');
		});

		it('renders embeds-specific warning message', () => {
			renderModal('embeds');
			expect(screen.getByText(/selected embeds are already assigned/i)).toBeInTheDocument();
		});
	});

	describe('Conflict type: both', () => {
		it('renders correct title for both conflict', () => {
			renderModal('both');
			expect(screen.getByTestId('modal-title').textContent).toBe(
				'Placements/Embeds Already Assigned',
			);
		});

		it('renders message about both placements and embeds', () => {
			renderModal('both');
			expect(
				screen.getByText(/selected placements and embeds are already assigned/i),
			).toBeInTheDocument();
		});
	});

	describe('Action buttons', () => {
		it('renders Cancel and Confirm & Apply buttons', () => {
			renderModal('placements');
			expect(screen.getByText('Cancel')).toBeInTheDocument();
			expect(screen.getByText('Confirm & Apply')).toBeInTheDocument();
		});

		it('calls onClose when Cancel is clicked', () => {
			const { onClose } = renderModal('placements');
			fireEvent.click(screen.getByText('Cancel'));
			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('calls onConfirm when "Confirm & Apply" is clicked', () => {
			const { onConfirm } = renderModal('placements');
			fireEvent.click(screen.getByText('Confirm & Apply'));
			expect(onConfirm).toHaveBeenCalledTimes(1);
		});

		it('does not call onApply when Cancel is clicked', () => {
			const { onConfirm } = renderModal('placements');
			fireEvent.click(screen.getByText('Cancel'));
			expect(onConfirm).not.toHaveBeenCalled();
		});
	});

	describe('Continuation message', () => {
		it('renders the "if you continue" message for placements', () => {
			renderModal('placements');
			expect(
				screen.getByText(
					/If you continue, they will be removed from their current preset/i,
				),
			).toBeInTheDocument();
		});

		it('renders the "if you continue" message for embeds', () => {
			renderModal('embeds');
			expect(
				screen.getByText(
					/If you continue, they will be removed from their current preset/i,
				),
			).toBeInTheDocument();
		});

		it('renders the "if you continue" message for both', () => {
			renderModal('both');
			expect(
				screen.getByText(
					/If you continue, they will be removed from their current preset/i,
				),
			).toBeInTheDocument();
		});
	});
});
