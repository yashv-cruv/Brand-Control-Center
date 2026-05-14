import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import SwitchCommunityModal from '../SwitchCommunityModal';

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
	}: {
		children: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
	}) => <div data-testid='modal-header'>{children}</div>,
	ModalTitle: ({
		children,
	}: {
		children: React.ReactNode;
		tag?: string;
		className?: string;
		id?: string;
	}) => <h4 data-testid='modal-title'>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
	}: {
		children: React.ReactNode;
		onClick?: () => void;
		isLink?: boolean;
		color?: string;
	}) => <button onClick={onClick}>{children}</button>,
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SwitchCommunityModal', () => {
	const mockSetIsOpen = vi.fn();
	const mockOnSwitch = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Visibility ───────────────────────────────────────────────────────────
	describe('Visibility', () => {
		it('renders modal when isOpen is true', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render modal when isOpen is false', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={false}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});
	});

	// ─── Public type (type=1) ─────────────────────────────────────────────────
	describe('Public type (type=1)', () => {
		it('shows "Switch community to Public?" in title', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.getByTestId('modal-title').textContent).toContain(
				'Switch community to Public?',
			);
		});

		it('shows auto-join message body for public type', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(
				screen.getByText(
					/All users who request to join the community will automatically be added/,
				),
			).toBeInTheDocument();
		});

		it('shows "Switch to Public" button', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.getByText('Switch to Public')).toBeInTheDocument();
		});

		it('calls onSwitch(1) when Switch to Public is clicked', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Switch to Public'));
			expect(mockOnSwitch).toHaveBeenCalledWith(1);
		});

		it('calls setIsOpen(false) when Switch to Public is clicked', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Switch to Public'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});

		it('calls onSwitch(2) with opposite type when Cancel is clicked', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Cancel'));
			expect(mockOnSwitch).toHaveBeenCalledWith(2);
		});

		it('calls setIsOpen(false) when Cancel is clicked', () => {
			render(
				<SwitchCommunityModal
					type={1}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Cancel'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Private type (type=2) ────────────────────────────────────────────────
	describe('Private type (type=2)', () => {
		it('shows "Are you sure you want to continue?" in title', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.getByTestId('modal-title').textContent).toContain(
				'Are you sure you want to continue?',
			);
		});

		it('shows embed removal warning for private type', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(
				screen.getByText(
					/Making this community private will remove all videos from any existing embeds/,
				),
			).toBeInTheDocument();
		});

		it('shows "Switch to Private" button', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			expect(screen.getByText('Switch to Private')).toBeInTheDocument();
		});

		it('calls onSwitch(2) when Switch to Private is clicked', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Switch to Private'));
			expect(mockOnSwitch).toHaveBeenCalledWith(2);
		});

		it('calls setIsOpen(false) when Switch to Private is clicked', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Switch to Private'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});

		it('calls onSwitch(1) with opposite type when Cancel is clicked', () => {
			render(
				<SwitchCommunityModal
					type={2}
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					onSwitch={mockOnSwitch}
				/>,
			);
			fireEvent.click(screen.getByText('Cancel'));
			expect(mockOnSwitch).toHaveBeenCalledWith(1);
		});
	});
});
