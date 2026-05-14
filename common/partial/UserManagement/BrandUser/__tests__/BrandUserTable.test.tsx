import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/roles', () => ({
	userInviteResendAPI: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({
		user: { email: 'current@example.com' },
		role: 'Owner',
	})),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockCopy = vi.fn();
vi.mock('use-clipboard-copy', () => ({
	useClipboard: () => ({ copy: mockCopy }),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Dropdown', () => ({
	default: ({ children }: any) => <div data-testid='dropdown'>{children}</div>,
	DropdownToggle: ({ children }: any) => <div data-testid='dropdown-toggle'>{children}</div>,
	DropdownMenu: ({ children }: any) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable }: any) => (
		<button onClick={onClick} disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	default: ({ sortDir }: any) => <span data-testid='sort-icon' data-dir={sortDir ?? ''} />,
}));

// ─── TableRoleDropdown mock ───────────────────────────────────────────────────
vi.mock('../RoleDropdown', () => ({
	default: ({ selectedRole, onSelect, isProcessing }: any) => {
		return (
			<div
				data-testid='role-dropdown'
				data-role={selectedRole.role}
				data-processing={String(isProcessing)}>
				<button data-testid='role-dropdown-btn' onClick={() => onSelect('role-2')}>
					{selectedRole.role}
				</button>
			</div>
		);
	},
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import BrandUserTable from '../BrandUserTable';
import { userInviteResendAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import showNotification from '@components/extras/showNotification';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockRoles = [
	{
		role: 'Admin',
		description: 'Admin role',
		is_default: true,
		_id: 'role-1',
		created_at: '2024-01-01',
		updated_at: '2024-01-01',
		no_of_users: 2,
	},
	{
		role: 'Member',
		description: 'Member role',
		is_default: false,
		_id: 'role-2',
		created_at: '2024-01-01',
		updated_at: '2024-01-01',
		no_of_users: 1,
	},
];

const mockUser = {
	user_id: 'user-1',
	email: 'user@example.com',
	role_key: 'Admin',
	role_id: 'role-1',
	status: 1,
	contact: '+1234567890',
	joined_at: '2024-01-15T00:00:00.000Z',
	is_ownership_transfer_initiated: 'false',
};

const pendingUser = {
	...mockUser,
	user_id: 'pending-1',
	email: 'pending@example.com',
	status: 2,
};

const ownerUser = {
	...mockUser,
	user_id: 'owner-1',
	email: 'owner@example.com',
	role_key: 'Owner',
};

const currentUserData = {
	...mockUser,
	user_id: 'current-1',
	email: 'current@example.com',
	role_key: 'Admin',
	status: 1,
};

const defaultPaginationConfig = {
	pageNo: 1,
	limit: 10,
	sortBy: null as string | null,
	sortDir: null as 'asc' | 'desc' | null,
	query: null as string | null,
};

const defaultProps = {
	data: [mockUser],
	onSetItem: vi.fn(),
	paginationConfig: defaultPaginationConfig,
	setPaginationConfig: vi.fn(),
	roles: mockRoles,
	onChangeRole: vi.fn(),
	isOwnership: false,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('BrandUserTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(useOptionsStore as any).mockReturnValue({
			user: { email: 'current@example.com' },
			role: 'Owner',
		});
	});

	// ─── Column rendering ─────────────────────────────────────────────────────
	describe('Column headers', () => {
		it('renders Email column header', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('Email')).toBeInTheDocument();
		});

		it('renders User Role column header in default (non-edit) mode', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('User Role')).toBeInTheDocument();
		});

		it('hides User Role column header in edit mode', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.queryByText('User Role')).not.toBeInTheDocument();
		});

		it('renders Contact column header', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('Contact')).toBeInTheDocument();
		});

		it('renders Joined column header', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('Joined')).toBeInTheDocument();
		});

		it('renders sort icon on Email column (sortable)', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByTestId('sort-icon')).toBeInTheDocument();
		});
	});

	// ─── Row data rendering ───────────────────────────────────────────────────
	describe('Row data rendering', () => {
		it('renders user email in row', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('user@example.com')).toBeInTheDocument();
		});

		it('shows "(Pending)" label for users with status 2', () => {
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			expect(screen.getByText('(Pending)')).toBeInTheDocument();
		});

		it('shows "(You)" label for the current logged-in user', () => {
			render(<BrandUserTable {...defaultProps} data={[currentUserData]} />);
			expect(screen.getByText('(You)')).toBeInTheDocument();
		});

		it('does not show "(You)" for other users', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			expect(screen.queryByText('(You)')).not.toBeInTheDocument();
		});

		it('shows "-" when contact is null', () => {
			const userWithoutContact = { ...mockUser, contact: null as any };
			render(<BrandUserTable {...defaultProps} data={[userWithoutContact]} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});

		it('shows formatted joined date when joined_at is provided', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
		});

		it('shows "-" for joined date when joined_at is missing', () => {
			const userWithoutDate = { ...mockUser, joined_at: undefined };
			render(<BrandUserTable {...defaultProps} data={[userWithoutDate as any]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders contact number when provided', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('+1234567890')).toBeInTheDocument();
		});
	});

	// ─── Role dropdown rendering ──────────────────────────────────────────────
	describe('Role dropdown rendering', () => {
		it('renders TableRoleDropdown for active non-current users in default mode', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByTestId('role-dropdown')).toBeInTheDocument();
		});

		it('shows plain role text (no dropdown) for pending users', () => {
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			expect(screen.queryByTestId('role-dropdown')).not.toBeInTheDocument();
			expect(screen.getByText(pendingUser.role_key)).toBeInTheDocument();
		});

		it('shows plain role text (no dropdown) for current user rows', () => {
			render(<BrandUserTable {...defaultProps} data={[currentUserData]} />);
			expect(screen.queryByTestId('role-dropdown')).not.toBeInTheDocument();
		});

		it('does not render role dropdown in edit mode', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.queryByTestId('role-dropdown')).not.toBeInTheDocument();
		});

		it('passes correct role to TableRoleDropdown', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByTestId('role-dropdown')).toHaveAttribute('data-role', 'Admin');
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Sorting', () => {
		it('calls setPaginationConfig with sortBy=email and sortDir=asc on first click', async () => {
			render(<BrandUserTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Email'));
			await waitFor(() => {
				expect(defaultProps.setPaginationConfig).toHaveBeenCalledWith(
					expect.objectContaining({ sortBy: 'email', sortDir: 'asc' }),
				);
			});
		});

		it('calls setPaginationConfig with sortDir=desc on second click', async () => {
			render(<BrandUserTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Email'));
			await waitFor(() =>
				expect(defaultProps.setPaginationConfig).toHaveBeenCalledWith(
					expect.objectContaining({ sortDir: 'asc' }),
				),
			);
			await userEvent.click(screen.getByText('Email'));
			await waitFor(() => {
				expect(defaultProps.setPaginationConfig).toHaveBeenCalledWith(
					expect.objectContaining({ sortBy: 'email', sortDir: 'desc' }),
				);
			});
		});

		it('Contact column header is not clickable (not sortable)', () => {
			render(<BrandUserTable {...defaultProps} />);
			const contactTh = screen.getByText('Contact').closest('th');
			expect(contactTh?.className).not.toContain('cursor-pointer');
		});
	});

	// ─── Copy Email action ────────────────────────────────────────────────────
	describe('Copy Email action', () => {
		it('renders Copy Email button in default mode', () => {
			render(<BrandUserTable {...defaultProps} />);
			expect(screen.getByText('Copy Email')).toBeInTheDocument();
		});

		it('clicking Copy Email copies user email to clipboard', async () => {
			render(<BrandUserTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Copy Email'));
			expect(mockCopy).toHaveBeenCalledWith(mockUser.email);
		});

		it('clicking Copy Email shows notification with email', async () => {
			render(<BrandUserTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Copy Email'));
			expect(showNotification).toHaveBeenCalledWith('Email Copied!', mockUser.email);
		});

		it('does not render Copy Email in edit mode', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.queryByText('Copy Email')).not.toBeInTheDocument();
		});
	});

	// ─── Transfer ownership action ────────────────────────────────────────────
	describe('Transfer ownership action', () => {
		it('shows Transfer ownership when conditions are met', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} isOwnership={false} />);
			expect(screen.getByText('Transfer ownership')).toBeInTheDocument();
		});

		it('hides Transfer ownership when isOwnership is true', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} isOwnership={true} />);
			expect(screen.queryByText('Transfer ownership')).not.toBeInTheDocument();
		});

		it('hides Transfer ownership for pending users (status 2)', () => {
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} isOwnership={false} />);
			expect(screen.queryByText('Transfer ownership')).not.toBeInTheDocument();
		});

		it('hides Transfer ownership for Owner role users', () => {
			render(<BrandUserTable {...defaultProps} data={[ownerUser]} isOwnership={false} />);
			expect(screen.queryByText('Transfer ownership')).not.toBeInTheDocument();
		});

		it('hides Transfer ownership when current user is not Owner', () => {
			(useOptionsStore as any).mockReturnValue({
				user: { email: 'current@example.com' },
				role: 'Admin',
			});
			render(<BrandUserTable {...defaultProps} data={[mockUser]} isOwnership={false} />);
			expect(screen.queryByText('Transfer ownership')).not.toBeInTheDocument();
		});

		it('clicking Transfer ownership calls onSetItem with correct action', async () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} isOwnership={false} />);
			await userEvent.click(screen.getByText('Transfer ownership'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(mockUser, 'transfer_ownership');
		});
	});

	// ─── Resend / Cancel ownership transfer ───────────────────────────────────
	describe('Resend and Cancel ownership transfer', () => {
		const ownershipInitiatedUser = {
			...mockUser,
			is_ownership_transfer_initiated: 'true',
		};

		it('shows Resend Transfer ownership when isOwnership is true and transfer initiated', () => {
			render(
				<BrandUserTable
					{...defaultProps}
					data={[ownershipInitiatedUser]}
					isOwnership={true}
				/>,
			);
			expect(screen.getByText('Resend Transfer ownership')).toBeInTheDocument();
		});

		it('shows Cancel Ownership Transfer when isOwnership is true and transfer initiated', () => {
			render(
				<BrandUserTable
					{...defaultProps}
					data={[ownershipInitiatedUser]}
					isOwnership={true}
				/>,
			);
			expect(screen.getByText('Cancel Ownership Transfer')).toBeInTheDocument();
		});

		it('clicking Resend Transfer ownership calls onSetItem', async () => {
			render(
				<BrandUserTable
					{...defaultProps}
					data={[ownershipInitiatedUser]}
					isOwnership={true}
				/>,
			);
			await userEvent.click(screen.getByText('Resend Transfer ownership'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(
				ownershipInitiatedUser,
				'resend_transfer_ownership',
			);
		});

		it('clicking Cancel Ownership Transfer calls onSetItem', async () => {
			render(
				<BrandUserTable
					{...defaultProps}
					data={[ownershipInitiatedUser]}
					isOwnership={true}
				/>,
			);
			await userEvent.click(screen.getByText('Cancel Ownership Transfer'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(
				ownershipInitiatedUser,
				'cancel_ownership',
			);
		});
	});

	// ─── Remove user action ───────────────────────────────────────────────────
	describe('Remove user action', () => {
		it('shows Remove user for non-Owner users who are not the current user', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			expect(screen.getByText('Remove user')).toBeInTheDocument();
		});

		it('hides Remove user for users with Owner role', () => {
			render(<BrandUserTable {...defaultProps} data={[ownerUser]} />);
			expect(screen.queryByText('Remove user')).not.toBeInTheDocument();
		});

		it('hides Remove user for the currently logged-in user', () => {
			render(<BrandUserTable {...defaultProps} data={[currentUserData]} />);
			expect(screen.queryByText('Remove user')).not.toBeInTheDocument();
		});

		it('clicking Remove user calls onSetItem with "remove"', async () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			await userEvent.click(screen.getByText('Remove user'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(mockUser, 'remove');
		});

		it('disables Remove user button when delete permission is denied', () => {
			(hasPermission as any).mockImplementation(
				(_module: string, action: string) => action !== 'delete',
			);
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			const removeBtn = screen.getByText('Remove user').closest('button');
			expect(removeBtn).toBeDisabled();
		});
	});

	// ─── Leave brand action ───────────────────────────────────────────────────
	describe('Leave brand action', () => {
		it('shows Leave brand for the current active user with a non-Owner role', () => {
			render(<BrandUserTable {...defaultProps} data={[currentUserData]} />);
			expect(screen.getByText('Leave brand')).toBeInTheDocument();
		});

		it('hides Leave brand for users other than the current user', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			expect(screen.queryByText('Leave brand')).not.toBeInTheDocument();
		});

		it('hides Leave brand for current user with Owner role', () => {
			const currentOwner = { ...currentUserData, role_key: 'Owner' };
			render(<BrandUserTable {...defaultProps} data={[currentOwner]} />);
			expect(screen.queryByText('Leave brand')).not.toBeInTheDocument();
		});

		it('hides Leave brand for current user with pending status', () => {
			const pendingCurrentUser = { ...currentUserData, status: 2 };
			render(<BrandUserTable {...defaultProps} data={[pendingCurrentUser]} />);
			expect(screen.queryByText('Leave brand')).not.toBeInTheDocument();
		});

		it('clicking Leave brand calls onSetItem with "leave"', async () => {
			render(<BrandUserTable {...defaultProps} data={[currentUserData]} />);
			await userEvent.click(screen.getByText('Leave brand'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(currentUserData, 'leave');
		});
	});

	// ─── Resend Invite action ─────────────────────────────────────────────────
	describe('Resend Invite action', () => {
		it('shows Resend Invite for pending users (status 2)', () => {
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			expect(screen.getByText('Resend Invite')).toBeInTheDocument();
		});

		it('hides Resend Invite for active users (status 1)', () => {
			render(<BrandUserTable {...defaultProps} data={[mockUser]} />);
			expect(screen.queryByText('Resend Invite')).not.toBeInTheDocument();
		});

		it('clicking Resend Invite calls userInviteResendAPI with user_id', async () => {
			(userInviteResendAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 200 });
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			await userEvent.click(screen.getByText('Resend Invite'));
			expect(userInviteResendAPI).toHaveBeenCalledWith({ user_id: pendingUser.user_id });
		});

		it('shows success notification when resend returns code 200', async () => {
			(userInviteResendAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 200 });
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			await userEvent.click(screen.getByText('Resend Invite'));
			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith(
					'Success',
					'Invite resent successfully!',
				);
			});
		});

		it('shows error notification when resend returns non-200 code', async () => {
			(userInviteResendAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 400 });
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			await userEvent.click(screen.getByText('Resend Invite'));
			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith('Error', 'Failed to resend invite!');
			});
		});

		it('shows error notification when resend API rejects', async () => {
			(userInviteResendAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
				new Error('Network error'),
			);
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			await userEvent.click(screen.getByText('Resend Invite'));
			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith('Error', 'Failed to resend invite!');
			});
		});

		it('disables Resend Invite when neither create nor edit permission is granted', () => {
			(hasPermission as any).mockReturnValue(false);
			render(<BrandUserTable {...defaultProps} data={[pendingUser]} />);
			const resendBtn = screen.getByText('Resend Invite').closest('button');
			expect(resendBtn).toBeDisabled();
		});
	});

	// ─── Edit mode actions ────────────────────────────────────────────────────
	describe('Edit mode actions', () => {
		it('shows Change role button in edit mode for Owner user', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.getByText('Change role')).toBeInTheDocument();
		});

		it('does not show Change role for non-Owner current users', () => {
			(useOptionsStore as any).mockReturnValue({
				user: { email: 'current@example.com' },
				role: 'Admin',
			});
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.queryByText('Change role')).not.toBeInTheDocument();
		});

		it('clicking Change role calls onSetItem with "change_role"', async () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			await userEvent.click(screen.getByText('Change role'));
			expect(defaultProps.onSetItem).toHaveBeenCalledWith(mockUser, 'change_role');
		});

		it('does not show Transfer ownership in edit mode', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' isOwnership={false} />);
			expect(screen.queryByText('Transfer ownership')).not.toBeInTheDocument();
		});

		it('does not show Copy Email in edit mode', () => {
			render(<BrandUserTable {...defaultProps} kind='edit' />);
			expect(screen.queryByText('Copy Email')).not.toBeInTheDocument();
		});
	});

	// ─── Role change via dropdown ─────────────────────────────────────────────
	describe('Role change via dropdown', () => {
		it('calls onChangeRole with userId and new roleId when role is selected', async () => {
			render(<BrandUserTable {...defaultProps} />);
			await userEvent.click(screen.getByTestId('role-dropdown-btn'));
			await waitFor(() => {
				expect(defaultProps.onChangeRole).toHaveBeenCalledWith('user-1', 'role-2');
			});
		});

		it('shows isProcessing=true on dropdown while role change is in progress', async () => {
			let resolveChange!: () => void;
			const pending = new Promise<void>((r) => {
				resolveChange = r;
			});
			const onChangeRole = vi.fn(() => pending);
			render(<BrandUserTable {...defaultProps} onChangeRole={onChangeRole} />);

			await act(async () => {
				await userEvent.click(screen.getByTestId('role-dropdown-btn'));
			});

			expect(screen.getByTestId('role-dropdown')).toHaveAttribute('data-processing', 'true');

			await act(async () => {
				resolveChange();
			});

			await waitFor(() => {
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-processing',
					'false',
				);
			});
		});

		it('resets isProcessing=false after role change resolves', async () => {
			(defaultProps.onChangeRole as ReturnType<typeof vi.fn>).mockResolvedValue(undefined);
			render(<BrandUserTable {...defaultProps} />);
			await act(async () => {
				await userEvent.click(screen.getByTestId('role-dropdown-btn'));
			});
			await waitFor(() => {
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-processing',
					'false',
				);
			});
		});
	});

	// ─── Multiple rows ────────────────────────────────────────────────────────
	describe('Multiple rows', () => {
		it('renders a row for each user in data', () => {
			const multiData = [
				mockUser,
				{ ...mockUser, user_id: 'user-2', email: 'b@example.com' },
			];
			render(<BrandUserTable {...defaultProps} data={multiData} />);
			expect(screen.getByText('user@example.com')).toBeInTheDocument();
			expect(screen.getByText('b@example.com')).toBeInTheDocument();
		});

		it('renders correct number of role dropdowns for eligible users', () => {
			const multiData = [
				mockUser,
				{ ...mockUser, user_id: 'user-2', email: 'b@example.com' },
			];
			render(<BrandUserTable {...defaultProps} data={multiData} />);
			expect(screen.getAllByTestId('role-dropdown')).toHaveLength(2);
		});
	});
});
