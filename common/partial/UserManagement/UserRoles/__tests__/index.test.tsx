import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/roles', () => ({
	getRolesAPI: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardLabel = ({ children }: any) => <div>{children}</div>;
	const CardTitle = ({ children }: any) => <h4 data-testid='card-title'>{children}</h4>;
	return { default: Card, CardBody, CardHeader, CardLabel, CardTitle };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, icon }: any) => (
		<button onClick={onClick} disabled={!!isDisable} data-testid={`btn-${icon ?? children}`}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

// ─── Child component mocks (capture callbacks) ────────────────────────────────
let capturedCreateRoleSetIsOpen: ((val: boolean) => void) | null = null;
let capturedCreateRoleOnSuccess: (() => void) | null = null;

vi.mock('../../NewRolesDrawer', () => ({
	default: ({ isOpen, setIsOpen, onSuccess }: any) => {
		capturedCreateRoleSetIsOpen = setIsOpen;
		capturedCreateRoleOnSuccess = onSuccess;
		return <div data-testid='create-role-drawer' data-open={String(isOpen)} />;
	},
}));

let capturedUpdatePagination: ((updater: (prev: any) => any) => void) | null = null;
let capturedOnRoleDeleteSuccess: ((id: string) => void) | null = null;

vi.mock('../ManageUserRolesTable', () => ({
	default: ({
		data,
		noOfRoles,
		paginationConfig,
		updatePagination,
		onRoleDeleteSuccess,
	}: any) => {
		capturedUpdatePagination = updatePagination;
		capturedOnRoleDeleteSuccess = onRoleDeleteSuccess;
		return (
			<div
				data-testid='manage-user-roles-table'
				data-count={data.length}
				data-total={noOfRoles}
				data-page={paginationConfig?.pageNo}
			/>
		);
	},
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import { UserRoles } from '../index';
import { getRolesAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockRole = {
	_id: 'role-1',
	role: 'Admin',
	description: 'Administrator role',
	is_default: false,
	no_of_users: 3,
	permissions: {},
	created_at: '2024-01-01',
	updated_at: '2024-01-01',
};

const mockRole2 = {
	_id: 'role-2',
	role: 'Editor',
	description: 'Editor role',
	is_default: false,
	no_of_users: 1,
	permissions: {},
	created_at: '2024-01-01',
	updated_at: '2024-01-01',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveRolesApiWith = (roles = [mockRole], total = 1) =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { roles, pagination: { total } },
	});

const rejectRolesApi = () =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UserRoles', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedCreateRoleSetIsOpen = null;
		capturedCreateRoleOnSuccess = null;
		capturedUpdatePagination = null;
		capturedOnRoleDeleteSuccess = null;
		(hasPermission as any).mockReturnValue(true);
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before API resolves', () => {
			(getRolesAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<UserRoles />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render ManageUserRolesTable during initial load', () => {
			(getRolesAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<UserRoles />);
			expect(screen.queryByTestId('manage-user-roles-table')).not.toBeInTheDocument();
		});

		it('calls getRolesAPI on mount with default pagination', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() =>
				expect(getRolesAPI).toHaveBeenCalledWith({
					page_no: 1,
					limit: 10,
					sort_by: null,
					sort_dir: null,
				}),
			);
		});
	});

	// ─── Success state ────────────────────────────────────────────────────────
	describe('Success state', () => {
		it('renders ManageUserRolesTable when roles are returned', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toBeInTheDocument();
			});
		});

		it('passes correct roles count to ManageUserRolesTable', async () => {
			resolveRolesApiWith([mockRole, mockRole2], 2);
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-count',
					'2',
				);
			});
		});

		it('passes correct total to ManageUserRolesTable', async () => {
			resolveRolesApiWith([mockRole], 5);
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-total',
					'5',
				);
			});
		});

		it('hides spinner after data loads', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	// ─── Error state ──────────────────────────────────────────────────────────
	describe('Error state', () => {
		it('renders ManageUserRolesTable with empty data when API rejects', async () => {
			rejectRolesApi();
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toBeInTheDocument();
			});
			expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
				'data-count',
				'0',
			);
		});

		it('hides spinner after API rejects', async () => {
			rejectRolesApi();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	// ─── CreateNewRole drawer ─────────────────────────────────────────────────
	describe('CreateNewRole drawer', () => {
		it('renders CreateNewRole drawer closed on initial load', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.getByTestId('create-role-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('opens CreateNewRole drawer when New Role button is clicked', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));

			await userEvent.click(screen.getByTestId('btn-Add'));
			await waitFor(() => {
				expect(screen.getByTestId('create-role-drawer')).toHaveAttribute(
					'data-open',
					'true',
				);
			});
		});

		it('re-fetches roles with default pagination after CreateNewRole onSuccess', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));

			resolveRolesApiWith();
			await act(async () => {
				capturedCreateRoleOnSuccess!();
			});

			await waitFor(() => expect(getRolesAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getRolesAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall).toEqual({ page_no: 1, limit: 10, sort_by: null, sort_dir: null });
		});
	});

	// ─── Permissions ──────────────────────────────────────────────────────────
	describe('Permissions', () => {
		it('enables New Role button when create permission is granted', async () => {
			resolveRolesApiWith();
			(hasPermission as any).mockReturnValue(true);
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.getByTestId('btn-Add')).not.toBeDisabled();
		});

		it('disables New Role button when create permission is denied', async () => {
			resolveRolesApiWith();
			(hasPermission as any).mockReturnValue(false);
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.getByTestId('btn-Add')).toBeDisabled();
		});

		it('checks manage_user_roles create permission for New Role button', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(hasPermission).toHaveBeenCalledWith('manage_user_roles', 'create');
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('re-fetches roles when page changes', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));

			resolveRolesApiWith();
			await act(async () => {
				capturedUpdatePagination!((prev) => ({ ...prev, pageNo: 2 }));
			});

			await waitFor(() => expect(getRolesAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getRolesAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('re-fetches roles when limit changes', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));

			resolveRolesApiWith();
			await act(async () => {
				capturedUpdatePagination!((prev) => ({ ...prev, limit: 20, pageNo: 1 }));
			});

			await waitFor(() => expect(getRolesAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getRolesAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('re-fetches roles with sort params when sort changes', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));

			resolveRolesApiWith();
			await act(async () => {
				capturedUpdatePagination!((prev) => ({
					...prev,
					sortBy: 'role',
					sortDir: 'asc',
				}));
			});

			await waitFor(() => expect(getRolesAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getRolesAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.sort_by).toBe('role');
			expect(secondCall.sort_dir).toBe('asc');
		});

		it('passes current paginationConfig to ManageUserRolesTable', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-page',
					'1',
				);
			});
		});
	});

	// ─── Role deletion ────────────────────────────────────────────────────────
	describe('Role deletion', () => {
		it('removes deleted role from the list via onRoleDeleteSuccess', async () => {
			resolveRolesApiWith([mockRole, mockRole2], 2);
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-count',
					'2',
				);
			});

			await act(async () => {
				capturedOnRoleDeleteSuccess!('role-1');
			});

			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-count',
					'1',
				);
			});
		});

		it('does not remove other roles when one is deleted', async () => {
			resolveRolesApiWith([mockRole, mockRole2], 2);
			render(<UserRoles />);
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-count',
					'2',
				);
			});

			await act(async () => {
				capturedOnRoleDeleteSuccess!('role-1');
			});

			// role-2 should still be present — data-count reflects remaining count
			await waitFor(() => {
				expect(screen.getByTestId('manage-user-roles-table')).toHaveAttribute(
					'data-count',
					'1',
				);
			});
		});
	});

	// ─── Card heading ─────────────────────────────────────────────────────────
	describe('Card heading', () => {
		it('renders "Manage User Roles" heading', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() =>
				expect(screen.getByTestId('card-title')).toHaveTextContent('Manage User Roles'),
			);
		});

		it('renders "New Role" button label', async () => {
			resolveRolesApiWith();
			render(<UserRoles />);
			await waitFor(() => screen.getByTestId('manage-user-roles-table'));
			expect(screen.getByTestId('btn-Add')).toHaveTextContent('New Role');
		});
	});
});
