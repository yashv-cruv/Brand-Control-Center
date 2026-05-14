import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AddCommunityBuildersModal from '../AddCommunityBuildersModal';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	bccCbInviteAPI: vi.fn(),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => ({
	__esModule: true,
	default: ({
		isOpen,
		children,
	}: {
		isOpen: boolean;
		children?: React.ReactNode;
		setOpen?: (v: boolean) => void;
		titleId?: string;
		isBodyScroll?: boolean;
		placement?: string;
	}) => (isOpen ? <div data-testid='off-canvas'>{children}</div> : null),
	OffCanvasHeader: ({
		children,
		setOpen,
		className,
	}: {
		children?: React.ReactNode;
		setOpen?: (v: boolean) => void;
		className?: string;
	}) => (
		<div data-testid='off-canvas-header'>
			{children}
			{setOpen && (
				<button data-testid='offcanvas-close' onClick={() => setOpen(false)}>
					Close
				</button>
			)}
		</div>
	),
	OffCanvasBody: ({
		children,
		className,
	}: {
		children?: React.ReactNode;
		className?: string;
	}) => <div data-testid='off-canvas-body'>{children}</div>,
	OffCanvasTitle: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
		<div data-testid='off-canvas-title'>{children}</div>
	),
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
		type?: string;
		className?: string;
	}) => (
		<button data-testid={`button-${children}`} onClick={onClick}>
			{children}
		</button>
	),
}));

// ─── UserInvitation mock ──────────────────────────────────────────────────────
let capturedUserInvitationProps: any = null;

vi.mock('@components/UserInvitation', () => ({
	__esModule: true,
	default: (props: any) => {
		capturedUserInvitationProps = props;
		return (
			<div data-testid='user-invitation'>
				{props.reactNodes?.headerChildren}
				{props.reactNodes?.cancelChildren}
				<span data-testid='workflow-name'>{props.workflowName}</span>
				<span data-testid='modal-type'>{props.modalType}</span>
				<button data-testid='trigger-on-success' onClick={() => props.onSuccess?.()}>
					Success
				</button>
				<button data-testid='trigger-reset' onClick={() => props.resetPage?.()}>
					Reset
				</button>
			</div>
		);
	},
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AddCommunityBuildersModal', () => {
	const mockSetIsOpenAddCB = vi.fn();
	const mockResetPage = vi.fn();

	const defaultProps = {
		isOpenAddCB: true,
		setIsOpenAddCB: mockSetIsOpenAddCB,
		resetPage: mockResetPage,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedUserInvitationProps = null;
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders off-canvas when isOpenAddCB is true', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByTestId('off-canvas')).toBeInTheDocument();
		});

		it('does not render when isOpenAddCB is false', () => {
			render(<AddCommunityBuildersModal {...defaultProps} isOpenAddCB={false} />);
			expect(screen.queryByTestId('off-canvas')).not.toBeInTheDocument();
		});

		it('renders "Add Creator" title', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByText('Add Creator')).toBeInTheDocument();
		});

		it('renders UserInvitation component', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByTestId('user-invitation')).toBeInTheDocument();
		});

		it('renders Cancel button', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByTestId('button-Cancel')).toBeInTheDocument();
		});
	});

	// ─── UserInvitation props ─────────────────────────────────────────────────
	describe('UserInvitation props', () => {
		it('passes workflowName "added-as-creator" to UserInvitation', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByTestId('workflow-name').textContent).toBe('added-as-creator');
		});

		it('passes modalType "member" to UserInvitation', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(screen.getByTestId('modal-type').textContent).toBe('member');
		});

		it('passes payloadConfig with is_cb_invite=true to UserInvitation', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(capturedUserInvitationProps?.payloadConfig).toEqual({
				nickname: { is_cb_invite: true },
			});
		});

		it('passes correct fileUploadConfig to UserInvitation', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			expect(capturedUserInvitationProps?.fileUploadConfig).toEqual({
				maxFileSize: 50,
				uploadPath: 'uploads/brands/cb_invitation/',
				types: ['csv'],
			});
		});
	});

	// ─── Cancel action ────────────────────────────────────────────────────────
	describe('Cancel action', () => {
		it('calls setIsOpenAddCB(false) when Cancel is clicked', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Cancel'));
			expect(mockSetIsOpenAddCB).toHaveBeenCalledWith(false);
		});
	});

	// ─── onSuccess callback ───────────────────────────────────────────────────
	describe('onSuccess callback', () => {
		it('calls setIsOpenAddCB(false) when UserInvitation onSuccess fires', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('trigger-on-success'));
			expect(mockSetIsOpenAddCB).toHaveBeenCalledWith(false);
		});
	});

	// ─── resetPage callback ───────────────────────────────────────────────────
	describe('resetPage callback', () => {
		it('calls resetPage when UserInvitation resetPage fires', () => {
			render(<AddCommunityBuildersModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('trigger-reset'));
			expect(mockResetPage).toHaveBeenCalled();
		});

		it('does not throw when resetPage prop is not provided', () => {
			const props = { isOpenAddCB: true, setIsOpenAddCB: mockSetIsOpenAddCB };
			render(<AddCommunityBuildersModal {...props} />);
			expect(() => {
				fireEvent.click(screen.getByTestId('trigger-reset'));
			}).not.toThrow();
		});
	});
});
