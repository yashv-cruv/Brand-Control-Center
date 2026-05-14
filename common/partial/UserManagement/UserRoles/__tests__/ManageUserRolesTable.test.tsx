import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockPush = vi.fn();
vi.mock('@hooks/useBrandRouter', () => ({
	useBrandRouter: vi.fn(() => ({ push: mockPush })),
	generatePath: vi.fn((path: string) => path),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../../menu', () => ({
	dashboardPagesMenu: {
		settings: {
			subMenu: {
				manageUserRoles: { path: '/settings/manage-user-roles' },
				managePermissions: { path: '/settings/manage-permissions' },
			},
		},
	},
}));

// ─── useSortableData mock ─────────────────────────────────────────────────────
const mockRequestSort = vi.fn();
let mockSortConfig: { key: string; direction: 'asc' | 'desc' } | null = null;

vi.mock('../../../../../hooks/useSortableData', () => ({
	default: vi.fn(() => ({
		sortConfig: mockSortConfig,
		requestSort: mockRequestSort,
	})),
}));

// ─── Helper mock ──────────────────────────────────────────────────────────────
vi.mock('../helper', () => ({
	userRolesColumns: [
		{ key: 'role', label: 'Name', isSort: true },
		{ key: 'description', label: 'Description', isSort: false },
		{ key: 'no_of_users', label: 'Users', isSort: false },
		{ key: 'action', label: '', action: false },
	],
	useManageUserRolesTableStyles: () => ({ dropdown: '' }),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, tag, to }: any) => (
		<button onClick={onClick} disabled={!!isDisable} data-to={to ?? ''}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	default: ({ children }: any) => <div data-testid='dropdown'>{children}</div>,
	DropdownToggle: ({ children }: any) => <div data-testid='dropdown-toggle'>{children}</div>,
	DropdownMenu: ({ children }: any) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	default: ({ sortDir }: any) => <span data-testid='sort-icon' data-dir={sortDir ?? ''} />,
}));

vi.mock('@components/PaginationButtons', () => ({
	default: ({ currentPage, setCurrentPage, setPerPage }: any) => (
		<div data-testid='pagination-buttons'>
			<button data-testid='next-page' onClick={() => setCurrentPage(currentPage + 1)}>
				Next
			</button>
			<button data-testid='change-per-page' onClick={() => setPerPage(20)}>
				Per Page 20
			</button>
		</div>
	),
}));

// ─── Child component mocks (capture callbacks) ────────────────────────────────
let capturedActionModalOnSuccess: (() => void) | null = null;
let capturedActionModalSetIsOpen: (() => void) | null = null;

vi.mock('../../ActionModal', () => ({
	default: ({ isOpen, setIsOpen, action, items, onSuccess }: any) => {
		capturedActionModalOnSuccess = onSuccess;
		capturedActionModalSetIsOpen = setIsOpen;
		return (
			<div
				data-testid='action-modal'
				data-open={String(isOpen)}
				data-action={action ?? ''}
				data-id={items?.id ?? ''}
			/>
		);
	},
}));

let capturedRoleDetailsSetIsOpen: ((val: any) => void) | null = null;
let capturedRoleDetailsFormData: any = null;

vi.mock('../../NewRolesDrawer', () => ({
	default: ({ isOpen, setIsOpen, formData, isViewOnly }: any) => {
		capturedRoleDetailsSetIsOpen = setIsOpen;
		capturedRoleDetailsFormData = formData;
		return (
			<div
				data-testid='role-details-drawer'
				data-open={String(isOpen)}
				data-view-only={String(isViewOnly ?? false)}
			/>
		);
	},
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import ManageUserRolesTable from '../ManageUserRolesTable';
import { hasPermission } from '@common/function/permissionUtils';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockRole = {
	_id: 'role-1',
	role: 'Admin',
	description: 'Administrator role with full access',
	is_default: false,
	no_of_users: 3,
	permissions: {
		read: {
			label: 'Read',
			resource: 'read',
			create: true,
			edit: true,
			delete: true,
			view: true,
		},
	},
	created_at: '2024-01-01',
	updated_at: '2024-01-01',
};

const mockDefaultRole = {
	_id: 'role-default',
	role: 'Owner',
	description: 'Default owner role',
	is_default: true,
	no_of_users: 1,
	permissions: {},
	created_at: '2024-01-01',
	updated_at: '2024-01-01',
};

const mockRoleNoUsers = {
	...mockRole,
	_id: 'role-empty',
	no_of_users: 0,
};

const defaultPaginationConfig = {
	pageNo: 1,
	limit: 10,
	sortBy: null as string | null,
	sortDir: null as string | null,
};

const defaultProps = {
	data: [mockRole],
	noOfRoles: 1,
	paginationConfig: defaultPaginationConfig,
	updatePagination: vi.fn(),
	onRoleDeleteSuccess: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ManageUserRolesTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedActionModalOnSuccess = null;
		capturedActionModalSetIsOpen = null;
		capturedRoleDetailsSetIsOpen = null;
		capturedRoleDetailsFormData = null;
		mockSortConfig = null;
		(hasPermission as any).mockReturnValue(true);
	});

	// ─── Column headers ───────────────────────────────────────────────────────
	describe('Column headers', () => {
		it('renders "Name" column header', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Name')).toBeInTheDocument();
		});

		it('renders "Description" column header', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Description')).toBeInTheDocument();
		});

		it('renders "Users" column header', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Users')).toBeInTheDocument();
		});

		it('renders sort icon on the sortable Name column', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByTestId('sort-icon')).toBeInTheDocument();
		});
	});

	// ─── Row data rendering ───────────────────────────────────────────────────
	describe('Row data rendering', () => {
		it('renders role name in row', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Admin')).toBeInTheDocument();
		});

		it('renders description in row', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Administrator role with full access')).toBeInTheDocument();
		});

		it('renders no_of_users in row', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('3')).toBeInTheDocument();
		});

		it('renders "0" when no_of_users is 0', () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRoleNoUsers]} />);
			expect(screen.getByText('0')).toBeInTheDocument();
		});

		it('renders a row for each role in data', () => {
			render(
				<ManageUserRolesTable
					{...defaultProps}
					data={[mockRole, mockDefaultRole]}
					noOfRoles={2}
				/>,
			);
			expect(screen.getByText('Admin')).toBeInTheDocument();
			expect(screen.getByText('Owner')).toBeInTheDocument();
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Sorting', () => {
		it('calls requestSort with "role" key when Name header is clicked', async () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Name'));
			expect(mockRequestSort).toHaveBeenCalledWith('role');
		});

		it('does not call requestSort when non-sortable Description header is clicked', async () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			await userEvent.click(screen.getByText('Description'));
			expect(mockRequestSort).not.toHaveBeenCalled();
		});

		it('calls updatePagination with sortBy and sortDir when sortConfig is set', async () => {
			mockSortConfig = { key: 'role', direction: 'asc' };
			render(<ManageUserRolesTable {...defaultProps} />);
			await waitFor(() => {
				expect(defaultProps.updatePagination).toHaveBeenCalled();
			});
			const updater = (defaultProps.updatePagination as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			const result = updater({ pageNo: 1, limit: 10, sortBy: null, sortDir: null });
			expect(result.sortBy).toBe('role');
			expect(result.sortDir).toBe('asc');
		});

		it('does not call updatePagination on mount when sortConfig is null', () => {
			mockSortConfig = null;
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(defaultProps.updatePagination).not.toHaveBeenCalled();
		});
	});

	// ─── ActionButton — default role (is_default=true) ────────────────────────
	describe('ActionButton for default (is_default=true) role', () => {
		it('renders "View Details" button', () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			expect(screen.getByText('View Details')).toBeInTheDocument();
		});

		it('does not render "Edit role" button', () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			expect(screen.queryByText('Edit role')).not.toBeInTheDocument();
		});

		it('does not render "Delete role" button', () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			expect(screen.queryByText('Delete role')).not.toBeInTheDocument();
		});

		it('does not render "Manage Permissions" button', () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			expect(screen.queryByText('Manage Permissions')).not.toBeInTheDocument();
		});
	});

	// ─── ActionButton — custom role (is_default=false) ────────────────────────
	describe('ActionButton for custom (is_default=false) role', () => {
		it('renders "Edit role" button', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Edit role')).toBeInTheDocument();
		});

		it('renders "Manage Permissions" button', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Manage Permissions')).toBeInTheDocument();
		});

		it('renders "Delete role" button', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Delete role')).toBeInTheDocument();
		});

		it('does not render "View Details" button', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.queryByText('View Details')).not.toBeInTheDocument();
		});
	});

	// ─── Role deletion modal ──────────────────────────────────────────────────
	describe('Role deletion modal', () => {
		it('ActionModal is closed on initial render', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('clicking Delete opens modal with "role_deletion" action when role has users', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRole]} />);
			await userEvent.click(screen.getByText('Delete role'));
			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true');
				expect(screen.getByTestId('action-modal')).toHaveAttribute(
					'data-action',
					'role_deletion',
				);
			});
		});

		it('clicking Delete opens modal with "confirm_role_deletion" action when role has 0 users', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRoleNoUsers]} />);
			await userEvent.click(screen.getByText('Delete role'));
			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute(
					'data-action',
					'confirm_role_deletion',
				);
			});
		});

		it('passes correct role id to ActionModal items', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRole]} />);
			await userEvent.click(screen.getByText('Delete role'));
			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-id', 'role-1');
			});
		});

		it('ActionModal onSuccess calls onRoleDeleteSuccess with the role id', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRole]} />);
			await userEvent.click(screen.getByText('Delete role'));
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				capturedActionModalOnSuccess!();
			});

			expect(defaultProps.onRoleDeleteSuccess).toHaveBeenCalledWith('role-1');
		});

		it('ActionModal closes when setIsOpen callback is called', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRole]} />);
			await userEvent.click(screen.getByText('Delete role'));
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				capturedActionModalSetIsOpen!();
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
			});
		});
	});

	// ─── Role details drawer (View Details) ───────────────────────────────────
	describe('Role details drawer', () => {
		it('role details drawer is closed on initial render', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByTestId('role-details-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('clicking View Details opens role details drawer', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			await userEvent.click(screen.getByText('View Details'));
			await waitFor(() => {
				expect(screen.getByTestId('role-details-drawer')).toHaveAttribute(
					'data-open',
					'true',
				);
			});
		});

		it('opens drawer in view-only mode', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			await userEvent.click(screen.getByText('View Details'));
			await waitFor(() => {
				expect(screen.getByTestId('role-details-drawer')).toHaveAttribute(
					'data-view-only',
					'true',
				);
			});
		});

		it('passes correct role, description, and permissions to drawer formData', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			await userEvent.click(screen.getByText('View Details'));
			await waitFor(() => {
				expect(capturedRoleDetailsFormData).toMatchObject({
					role: mockDefaultRole.role,
					description: mockDefaultRole.description,
					permissions: mockDefaultRole.permissions,
				});
			});
		});

		it('closes role details drawer when setIsOpen callback is called', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockDefaultRole]} />);
			await userEvent.click(screen.getByText('View Details'));
			await waitFor(() =>
				expect(screen.getByTestId('role-details-drawer')).toHaveAttribute(
					'data-open',
					'true',
				),
			);

			await act(async () => {
				capturedRoleDetailsSetIsOpen!(null);
			});

			await waitFor(() => {
				expect(screen.getByTestId('role-details-drawer')).toHaveAttribute(
					'data-open',
					'false',
				);
			});
		});
	});

	// ─── Row navigation ───────────────────────────────────────────────────────
	describe('Row navigation', () => {
		it('navigates to manage permissions path when a non-Owner row is clicked', async () => {
			render(<ManageUserRolesTable {...defaultProps} data={[mockRole]} />);
			const row = screen.getByText('Admin').closest('tr');
			await userEvent.click(row!);
			expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('role-1'));
		});

		it('does not navigate when the Owner role row is clicked', async () => {
			render(
				<ManageUserRolesTable {...defaultProps} data={[{ ...mockRole, role: 'Owner' }]} />,
			);
			const row = screen.getByText('Owner').closest('tr');
			await userEvent.click(row!);
			expect(mockPush).not.toHaveBeenCalled();
		});
	});

	// ─── Permissions ──────────────────────────────────────────────────────────
	describe('Permissions', () => {
		it('disables Edit role button when edit permission is denied', () => {
			(hasPermission as any).mockImplementation(
				(_module: string, action: string) => action !== 'edit',
			);
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Edit role').closest('button')).toBeDisabled();
		});

		it('disables Manage Permissions button when edit permission is denied', () => {
			(hasPermission as any).mockImplementation(
				(_module: string, action: string) => action !== 'edit',
			);
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Manage Permissions').closest('button')).toBeDisabled();
		});

		it('disables Delete role button when delete permission is denied', () => {
			(hasPermission as any).mockImplementation(
				(_module: string, action: string) => action !== 'delete',
			);
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Delete role').closest('button')).toBeDisabled();
		});

		it('enables Edit role button when edit permission is granted', () => {
			(hasPermission as any).mockReturnValue(true);
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Edit role').closest('button')).not.toBeDisabled();
		});

		it('enables Delete role button when delete permission is granted', () => {
			(hasPermission as any).mockReturnValue(true);
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByText('Delete role').closest('button')).not.toBeDisabled();
		});

		it('checks manage_user_roles edit permission', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(hasPermission).toHaveBeenCalledWith('manage_user_roles', 'edit');
		});

		it('checks manage_user_roles delete permission', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(hasPermission).toHaveBeenCalledWith('manage_user_roles', 'delete');
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('renders PaginationButtons', () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
		});

		it('calls updatePagination with incremented pageNo when Next is clicked', async () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			await userEvent.click(screen.getByTestId('next-page'));
			expect(defaultProps.updatePagination).toHaveBeenCalled();
			const updater = (defaultProps.updatePagination as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			const result = updater({ pageNo: 1, limit: 10, sortBy: null, sortDir: null });
			expect(result.pageNo).toBe(2);
		});

		it('calls updatePagination with new limit and resets pageNo to 1 when per-page changes', async () => {
			render(<ManageUserRolesTable {...defaultProps} />);
			await userEvent.click(screen.getByTestId('change-per-page'));
			expect(defaultProps.updatePagination).toHaveBeenCalled();
			const updater = (defaultProps.updatePagination as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			const result = updater({ pageNo: 3, limit: 10, sortBy: null, sortDir: null });
			expect(result.limit).toBe(20);
			expect(result.pageNo).toBe(1);
		});
	});
});
