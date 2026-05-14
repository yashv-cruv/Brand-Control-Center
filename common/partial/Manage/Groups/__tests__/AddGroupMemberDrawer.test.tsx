import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AddGroupMemberDrawer from '../AddGroupMemberDrawer';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	bccCbCollaboratorInviteAPI: vi.fn(),
}));

// ─── UserInvitation mock ──────────────────────────────────────────────────────
let capturedOnSuccess: (() => void) | null = null;
let capturedResetPage: ((type: number) => void) | null = null;
let capturedApiCallFunction: any = null;
let capturedListOfLoops: string[] = [];

vi.mock('@components/UserInvitation', () => ({
	__esModule: true,
	default: ({
		onSuccess,
		resetPage,
		apiCallFunction,
		listOfLoops,
		submitBtnText,
		workflowName,
		cancelChildren,
		reactNodes,
	}: {
		onSuccess: () => void;
		resetPage: (type: number) => void;
		apiCallFunction: any;
		listOfLoops: string[];
		submitBtnText?: string;
		workflowName?: string;
		cancelChildren?: React.ReactNode;
		reactNodes?: any;
		modalType?: string;
		fileUploadConfig?: any;
		payloadConfig?: any;
		brandMetaData?: any;
	}) => {
		capturedOnSuccess = onSuccess;
		capturedResetPage = resetPage;
		capturedApiCallFunction = apiCallFunction;
		capturedListOfLoops = listOfLoops;
		return (
			<div data-testid='user-invitation'>
				<span data-testid='submit-btn-text'>{submitBtnText}</span>
				<span data-testid='workflow-name'>{workflowName}</span>
				<span data-testid='loops-count'>{listOfLoops.length}</span>
				{reactNodes?.cancelChildren}
				<button data-testid='invitation-success' onClick={onSuccess}>
					Invite Success
				</button>
				<button data-testid='invitation-reset' onClick={() => resetPage(1)}>
					Reset
				</button>
			</div>
		);
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setOpen?: (v: boolean) => void;
		titleId?: string;
		placement?: string;
		tag?: string;
	}) => (isOpen ? <div data-testid='offcanvas'>{children}</div> : null),
	OffCanvasBody: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='offcanvas-body'>{children}</div>
	),
	OffCanvasHeader: ({
		children,
		setOpen,
	}: {
		children: React.ReactNode;
		setOpen?: (v: boolean) => void;
	}) => <div data-testid='offcanvas-header'>{children}</div>,
	OffCanvasTitle: ({
		children,
		id,
		className,
	}: {
		children: React.ReactNode;
		id?: string;
		className?: string;
	}) => <h4 data-testid='offcanvas-title'>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		type,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		type?: string;
		color?: string;
		isLink?: boolean;
		className?: string;
	}) => (
		<button data-testid='cancel-button' onClick={onClick} type={type}>
			{children}
		</button>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { bccCbCollaboratorInviteAPI } from '@lib/api/onbordingstep';

const mockBccCbCollaboratorInviteAPI = bccCbCollaboratorInviteAPI as ReturnType<typeof vi.fn>;

const defaultProps = {
	groupId: 'group-1',
	isCanvasOpen: true,
	setIsCanvasOpen: vi.fn(),
	resetPage: vi.fn(),
	metadata: {
		groupCommunityName: 'Test Community',
		groupName: 'Test Group',
	},
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AddGroupMemberDrawer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnSuccess = null;
		capturedResetPage = null;
		capturedApiCallFunction = null;
		capturedListOfLoops = [];
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders OffCanvas when isCanvasOpen is true', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('offcanvas')).toBeInTheDocument();
		});

		it('does not render OffCanvas when isCanvasOpen is false', () => {
			render(<AddGroupMemberDrawer {...defaultProps} isCanvasOpen={false} />);
			expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
		});

		it('renders "Add Members" title', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('offcanvas-title')).toHaveTextContent('Add Members');
		});

		it('renders UserInvitation component', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('user-invitation')).toBeInTheDocument();
		});

		it('passes "Add Members" as submitBtnText to UserInvitation', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('submit-btn-text').textContent).toBe('Add Members');
		});

		it('passes correct workflow name to UserInvitation', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('workflow-name').textContent).toBe('added-as-group-member');
		});

		it('passes groupId in listOfLoops to UserInvitation', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(screen.getByTestId('loops-count').textContent).toBe('1');
			expect(capturedListOfLoops).toContain('group-1');
		});

		it('passes empty listOfLoops when groupId is empty string', () => {
			render(<AddGroupMemberDrawer {...defaultProps} groupId='' />);
			expect(capturedListOfLoops).toHaveLength(0);
		});
	});

	// ─── Close behaviour ──────────────────────────────────────────────────────
	describe('Close behaviour', () => {
		it('calls setIsCanvasOpen(false) when invitation succeeds', () => {
			const mockSetIsCanvasOpen = vi.fn();
			render(
				<AddGroupMemberDrawer {...defaultProps} setIsCanvasOpen={mockSetIsCanvasOpen} />,
			);
			fireEvent.click(screen.getByTestId('invitation-success'));
			expect(mockSetIsCanvasOpen).toHaveBeenCalledWith(false);
		});

		it('calls setIsCanvasOpen(false) when Cancel is clicked', () => {
			const mockSetIsCanvasOpen = vi.fn();
			render(
				<AddGroupMemberDrawer {...defaultProps} setIsCanvasOpen={mockSetIsCanvasOpen} />,
			);
			fireEvent.click(screen.getByTestId('cancel-button'));
			expect(mockSetIsCanvasOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Reset page ───────────────────────────────────────────────────────────
	describe('Reset page', () => {
		it('calls resetPage when UserInvitation triggers reset', () => {
			const mockResetPage = vi.fn();
			render(<AddGroupMemberDrawer {...defaultProps} resetPage={mockResetPage} />);
			fireEvent.click(screen.getByTestId('invitation-reset'));
			expect(mockResetPage).toHaveBeenCalledWith(1);
		});
	});

	// ─── API function ─────────────────────────────────────────────────────────
	describe('API configuration', () => {
		it('passes bccCbCollaboratorInviteAPI as apiCallFunction', () => {
			render(<AddGroupMemberDrawer {...defaultProps} />);
			expect(capturedApiCallFunction).toBe(mockBccCbCollaboratorInviteAPI);
		});
	});
});
