import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeleteTopicModal from '../DeleteTopicModal';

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
	const ModalFooter = ({ children }: any) => <div>{children}</div>;
	return { default: Modal, ModalBody, ModalHeader, ModalTitle, ModalFooter };
});

const baseProps = {
	isOpen: true,
	setIsOpen: vi.fn(),
	onDelete: vi.fn(),
	deleteTopic: { topicName: 'AI', parentCatId: 'cat1', topicId: 't1' },
};

describe('DeleteTopicModal', () => {
	beforeEach(() => vi.clearAllMocks());

	it('renders nothing when closed', () => {
		render(<DeleteTopicModal {...baseProps} isOpen={false} />);
		expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
	});

	it('shows delete topic title', () => {
		render(<DeleteTopicModal {...baseProps} />);
		expect(screen.getByText('Are you sure you want to delete this topic?')).toBeInTheDocument();
	});

	it('shows topic name in body', () => {
		render(<DeleteTopicModal {...baseProps} />);
		expect(screen.getByText(/Deleting this AI/)).toBeInTheDocument();
	});

	it('shows Cancel and Delete buttons', () => {
		render(<DeleteTopicModal {...baseProps} />);
		expect(screen.getByText('Cancel')).toBeInTheDocument();
		expect(screen.getByText('Delete')).toBeInTheDocument();
	});

	it('calls setIsOpen(false) on Cancel', async () => {
		render(<DeleteTopicModal {...baseProps} />);
		await userEvent.click(screen.getByText('Cancel'));
		expect(baseProps.setIsOpen).toHaveBeenCalledWith(false);
	});

	it('calls onDelete with parentCatId and topicId on Delete', async () => {
		render(<DeleteTopicModal {...baseProps} />);
		await userEvent.click(screen.getByText('Delete'));
		expect(baseProps.onDelete).toHaveBeenCalledWith('cat1', 't1');
	});

	it('disables buttons and shows spinner when isSubmitLoading=true', () => {
		render(<DeleteTopicModal {...baseProps} isSubmitLoading />);
		expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
		expect(screen.getByText('Delete').closest('button')).toBeDisabled();
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});
});
