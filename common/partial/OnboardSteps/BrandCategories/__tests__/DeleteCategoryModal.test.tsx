import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeleteCategoryModal from '../DeleteCategoryModal';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			onClick={onClick}
			type={type === 'submit' ? 'submit' : 'button'}
			disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Modal', () => {
	const Modal = ({ children, isOpen }: any) =>
		isOpen ? <div data-testid='modal'>{children}</div> : null;
	const ModalBody = ({ children }: any) => <div>{children}</div>;
	const ModalHeader = ({ children }: any) => <div>{children}</div>;
	const ModalTitle = ({ children }: any) => <h4>{children}</h4>;
	const ModalFooter = ({ children }: any) => <div data-testid='modal-footer'>{children}</div>;
	return { default: Modal, ModalBody, ModalHeader, ModalTitle, ModalFooter };
});

const baseProps = {
	isOpen: true,
	setIsOpen: vi.fn(),
	onDelete: vi.fn(),
	deleteCategory: { name: 'Tech', id: 'cat1' },
};

describe('DeleteCategoryModal', () => {
	beforeEach(() => vi.clearAllMocks());

	it('renders nothing when closed', () => {
		render(<DeleteCategoryModal {...baseProps} isOpen={false} noOfCategories={5} />);
		expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
	});

	describe('noOfCategories > 3', () => {
		it('shows delete confirmation title', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} />);
			expect(
				screen.getByText('Are you sure you want to delete this category?'),
			).toBeInTheDocument();
		});

		it('shows delete warning body text', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} />);
			expect(screen.getByText(/Deleting this Tech/)).toBeInTheDocument();
		});

		it('shows Cancel and Delete buttons', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} />);
			expect(screen.getByText('Cancel')).toBeInTheDocument();
			expect(screen.getByText('Delete')).toBeInTheDocument();
		});

		it('calls setIsOpen(false) on Cancel', async () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} />);
			await userEvent.click(screen.getByText('Cancel'));
			expect(baseProps.setIsOpen).toHaveBeenCalledWith(false);
		});

		it('calls onDelete with category id on Delete', async () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} />);
			await userEvent.click(screen.getByText('Delete'));
			expect(baseProps.onDelete).toHaveBeenCalledWith(['cat1']);
		});

		it('disables buttons and shows spinner when isSubmitLoading=true', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={4} isSubmitLoading />);
			expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	describe('noOfCategories <= 3', () => {
		it('shows cannot delete title', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={3} />);
			expect(screen.getByText('Cannot delete this category Tech')).toBeInTheDocument();
		});

		it('shows minimum categories message', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={3} />);
			expect(screen.getByText(/minimum of 3 categories/)).toBeInTheDocument();
		});

		it('shows Ok button instead of Delete/Cancel', () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={3} />);
			expect(screen.getByText('Ok')).toBeInTheDocument();
			expect(screen.queryByText('Delete')).not.toBeInTheDocument();
		});

		it('calls setIsOpen(false) on Ok', async () => {
			render(<DeleteCategoryModal {...baseProps} noOfCategories={3} />);
			await userEvent.click(screen.getByText('Ok'));
			expect(baseProps.setIsOpen).toHaveBeenCalledWith(false);
		});
	});
});
