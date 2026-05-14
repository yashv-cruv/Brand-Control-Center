import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/roles', () => ({
	getRolesAPI: vi.fn(),
	updateRoleAPI: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockBack = vi.fn();
const mockPush = vi.fn();
const mockGeneratePath = vi.fn((path: string) => path);

vi.mock('@hooks/useBrandRouter', () => ({
	useBrandRouter: vi.fn(() => ({
		back: mockBack,
		push: mockPush,
		generatePath: mockGeneratePath,
	})),
}));

// ─── Notification mock ────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../../menu', () => ({
	dashboardPagesMenu: {
		settings: {
			subMenu: {
				manageUserRoles: { path: 'settings/manage-user-roles' },
				managePermissions: { path: 'settings/manage-user-roles/permissions' },
				manageBrandUsers: { path: 'settings/manage-brand-users' },
			},
		},
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardLabel = ({ children }: any) => <div>{children}</div>;
	const CardTitle = ({ children }: any) => <h4 data-testid='card-title'>{children}</h4>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterRight = ({ children }: any) => (
		<div data-testid='card-footer-right'>{children}</div>
	);
	return {
		default: Card,
		CardBody,
		CardHeader,
		CardLabel,
		CardTitle,
		CardFooter,
		CardFooterRight,
	};
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable }: any) => {
		const getLabel = (c: any): string => {
			if (typeof c === 'string') return c.trim();
			if (Array.isArray(c))
				return c
					.filter((i) => typeof i === 'string')
					.join('')
					.trim();
			return '';
		};
		return (
			<button
				onClick={onClick}
				disabled={!!isDisable}
				data-testid={`btn-${getLabel(children)}`}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall }: any) => <div data-testid={isSmall ? 'spinner-small' : 'spinner'} />,
}));

// ─── Child component mocks (capture callbacks) ────────────────────────────────
let capturedOnChange: ((role: any) => void) | null = null;

vi.mock('../../RoleDropdown', () => ({
	default: ({ selected, onChange, roles, isDefault }: any) => {
		capturedOnChange = onChange;
		return (
			<div
				data-testid='role-dropdown'
				data-selected={selected}
				data-count={roles?.length ?? 0}
				data-is-default={String(!!isDefault)}
			/>
		);
	},
}));

let capturedGetPermissions: ((data: any) => void) | null = null;

vi.mock('@common/partial/PermissionsTable', () => ({
	default: ({ data, getPemissions, isViewOnly, currentRoleId }: any) => {
		capturedGetPermissions = getPemissions;
		return (
			<div
				data-testid='permissions-table'
				data-view-only={String(!!isViewOnly)}
				data-role-id={currentRoleId ?? ''}
			/>
		);
	},
}));

let capturedModalOnSuccess: (() => Promise<void>) | null = null;
let capturedModalOnCancel: (() => void) | null = null;
let capturedModalSetIsOpen: (() => void) | null = null;

vi.mock('../../ActionModal', () => ({
	default: ({ action, isOpen, onSuccess, onCancel, setIsOpen }: any) => {
		capturedModalOnSuccess = onSuccess;
		capturedModalOnCancel = onCancel;
		capturedModalSetIsOpen = setIsOpen;
		return (
			<div data-testid='action-modal' data-action={action ?? ''} data-open={String(isOpen)} />
		);
	},
}));

vi.mock('../../UserRoles/AlertMessagets', () => ({
	PermissionUpdateNote: () => <div data-testid='permission-update-note' />,
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import ManagePermissions from '../ManagePermissions';
import { getRolesAPI, updateRoleAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

// ─── ID constants ─────────────────────────────────────────────────────────────
const ROLE_1_ID = crypto.randomUUID();
const ROLE_2_ID = crypto.randomUUID();
const ROLE_3_ID = crypto.randomUUID();
const OWNER_ROLE_ID = crypto.randomUUID();

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockPermissions = {
	manage_brand_users: {
		create: true,
		edit: false,
		delete: false,
		view: true,
		label: 'Manage Brand Users',
		resource: 'manage_brand_users',
	},
};

const mockRole1 = {
	_id: ROLE_1_ID,
	role: 'Admin',
	description: 'Admin role',
	is_default: false,
	permissions: { ...mockPermissions },
};

const mockRole2 = {
	_id: ROLE_2_ID,
	role: 'Editor',
	description: 'Editor role',
	is_default: false,
	permissions: {
		manage_brand_users: {
			create: false,
			edit: true,
			delete: false,
			view: true,
			label: 'Manage Brand Users',
			resource: 'manage_brand_users',
		},
	},
};

const mockDefaultRole = {
	_id: ROLE_3_ID,
	role: 'Member',
	description: 'Default member role',
	is_default: true,
	permissions: {
		manage_brand_users: {
			create: false,
			edit: false,
			delete: false,
			view: true,
			label: 'Manage Brand Users',
			resource: 'manage_brand_users',
		},
	},
};

const ownerRole = {
	_id: OWNER_ROLE_ID,
	role: 'Owner',
	description: 'Owner role',
	is_default: true,
	permissions: {
		manage_brand_users: { create: true, edit: true, delete: true, view: true },
	},
};

const updatedPermissions = {
	manage_brand_users: {
		create: false,
		edit: true,
		delete: false,
		view: true,
		label: 'Manage Brand Users',
		resource: 'manage_brand_users',
	},
};

const defaultProps = { roleId: ROLE_1_ID };

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveRolesApiWith = (roles = [mockRole1, mockRole2]) =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { roles },
	});

const resolveRolesApiWithOwner = () =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { roles: [ownerRole, mockRole1, mockRole2] },
	});

const rejectRolesApi = () =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const resolveUpdateApiWith = (role = mockRole1) =>
	(updateRoleAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: role,
	});

const rejectUpdateApi = () =>
	(updateRoleAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ManagePermissions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnChange = null;
		capturedGetPermissions = null;
		capturedModalOnSuccess = null;
		capturedModalOnCancel = null;
		capturedModalSetIsOpen = null;
		(hasPermission as any).mockReturnValue(true);
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before roles resolve', () => {
			(getRolesAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<ManagePermissions {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render RoleDropdown during initial load', () => {
			(getRolesAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<ManagePermissions {...defaultProps} />);
			expect(screen.queryByTestId('role-dropdown')).not.toBeInTheDocument();
		});

		it('calls getRolesAPI on mount with page_no 1 and limit 100', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(getRolesAPI).toHaveBeenCalledWith({ page_no: 1, limit: 100 }),
			);
		});
	});

	// ─── After data loads ─────────────────────────────────────────────────────
	describe('After data loads', () => {
		it('renders "Manage Permissions for" heading', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('card-title')).toHaveTextContent(
					'Manage Permissions for',
				),
			);
		});

		it('renders RoleDropdown with the selected role name', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-selected',
					'Admin',
				),
			);
		});

		it('renders PermissionsTable', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('permissions-table')).toBeInTheDocument(),
			);
		});

		it('hides spinner after data loads', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('role-dropdown'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('passes the selected role id to PermissionsTable', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('permissions-table')).toHaveAttribute(
					'data-role-id',
					ROLE_1_ID,
				),
			);
		});
	});

	// ─── Error state ──────────────────────────────────────────────────────────
	describe('Error state', () => {
		it('keeps showing spinner when getRolesAPI rejects', async () => {
			rejectRolesApi();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => expect(getRolesAPI).toHaveBeenCalled());
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render RoleDropdown when getRolesAPI rejects', async () => {
			rejectRolesApi();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => expect(getRolesAPI).toHaveBeenCalled());
			expect(screen.queryByTestId('role-dropdown')).not.toBeInTheDocument();
		});
	});

	// ─── Owner role filtering ─────────────────────────────────────────────────
	describe('Owner role filtering', () => {
		it('excludes Owner role from the RoleDropdown', async () => {
			resolveRolesApiWithOwner();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('role-dropdown')).toBeInTheDocument());
			// Owner + mockRole1 + mockRole2 = 3 total, but Owner filtered → 2 passed
			expect(screen.getByTestId('role-dropdown')).toHaveAttribute('data-count', '2');
		});

		it('includes non-Owner roles in the RoleDropdown', async () => {
			resolveRolesApiWith([mockRole1, mockRole2]);
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute('data-count', '2'),
			);
		});
	});

	// ─── PermissionUpdateNote ─────────────────────────────────────────────────
	describe('PermissionUpdateNote', () => {
		it('shows PermissionUpdateNote when selected role is not default', async () => {
			resolveRolesApiWith([mockRole1]); // mockRole1.is_default = false
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('permission-update-note')).toBeInTheDocument(),
			);
		});

		it('hides PermissionUpdateNote when selected role is default', async () => {
			resolveRolesApiWith([mockDefaultRole]);
			render(<ManagePermissions roleId={ROLE_3_ID} />);
			await waitFor(() => screen.getByTestId('role-dropdown'));
			expect(screen.queryByTestId('permission-update-note')).not.toBeInTheDocument();
		});
	});

	// ─── Permissions (hasPermission) ──────────────────────────────────────────
	describe('Permissions (hasPermission)', () => {
		it('sets PermissionsTable to editable when edit permission is granted', async () => {
			resolveRolesApiWith();
			(hasPermission as any).mockReturnValue(true);
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));
			expect(screen.getByTestId('permissions-table')).toHaveAttribute(
				'data-view-only',
				'false',
			);
		});

		it('sets PermissionsTable to view-only when edit permission is denied', async () => {
			resolveRolesApiWith();
			(hasPermission as any).mockReturnValue(false);
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));
			expect(screen.getByTestId('permissions-table')).toHaveAttribute(
				'data-view-only',
				'true',
			);
		});

		it('sets PermissionsTable to view-only when selected role is a default role', async () => {
			resolveRolesApiWith([mockDefaultRole]);
			(hasPermission as any).mockReturnValue(true);
			render(<ManagePermissions roleId={ROLE_3_ID} />);
			await waitFor(() => screen.getByTestId('permissions-table'));
			expect(screen.getByTestId('permissions-table')).toHaveAttribute(
				'data-view-only',
				'true',
			);
		});

		it('checks manage_user_roles edit permission for PermissionsTable', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));
			expect(hasPermission).toHaveBeenCalledWith('manage_user_roles', 'edit');
		});
	});

	// ─── Save button state ────────────────────────────────────────────────────
	describe('Save button state', () => {
		it('disables Save button when permissions are unchanged', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Save'));
			expect(screen.getByTestId('btn-Save')).toBeDisabled();
		});

		it('enables Save button when permissions have been updated', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});

			await waitFor(() => expect(screen.getByTestId('btn-Save')).not.toBeDisabled());
		});

		it('disables Save button when all permissions are set to false', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			const allFalsePermissions = {
				manage_brand_users: {
					create: false,
					edit: false,
					delete: false,
					view: false,
					label: 'Manage Brand Users',
					resource: 'manage_brand_users',
				},
			};

			await act(async () => {
				capturedGetPermissions!(allFalsePermissions);
			});

			await waitFor(() => expect(screen.getByTestId('btn-Save')).toBeDisabled());
		});
	});

	// ─── Save action ──────────────────────────────────────────────────────────
	describe('Save action', () => {
		it('calls updateRoleAPI with role id and current permissions on save', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await waitFor(() => expect(screen.getByTestId('btn-Save')).not.toBeDisabled());

			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(updateRoleAPI).toHaveBeenCalledWith({
					_id: ROLE_1_ID,
					permissions: updatedPermissions,
				}),
			);
		});

		it('shows success notification after saving permissions', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(showNotification).toHaveBeenCalledWith(
					'Role Permissions Changed',
					expect.stringContaining('Admin'),
				),
			);
		});

		it('redirects to manage-user-roles path after saving', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(mockPush).toHaveBeenCalledWith('settings/manage-user-roles'),
			);
		});

		it('shows error notification when updateRoleAPI rejects', async () => {
			resolveRolesApiWith();
			rejectUpdateApi();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(showNotification).toHaveBeenCalledWith(
					'Error',
					'Something went wrong. Please try again later.',
				),
			);
		});

		it('does not call updateRoleAPI when Save button is disabled', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Save'));
			expect(screen.getByTestId('btn-Save')).toBeDisabled();
			expect(updateRoleAPI).not.toHaveBeenCalled();
		});
	});

	// ─── Cancel action ────────────────────────────────────────────────────────
	describe('Cancel action', () => {
		it('calls router.back() when Cancel is clicked', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Cancel'));

			await userEvent.click(screen.getByTestId('btn-Cancel'));

			expect(mockBack).toHaveBeenCalled();
		});
	});

	// ─── Role selection ───────────────────────────────────────────────────────
	describe('Role selection', () => {
		it('switches role immediately when no permissions have been changed', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('role-dropdown'));

			await act(async () => {
				capturedOnChange!(mockRole2);
			});

			await waitFor(() =>
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-selected',
					'Editor',
				),
			);
		});

		it('opens confirmation modal when switching role with pending permission changes', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			// Make permissions dirty
			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});

			// Now try to switch role
			await act(async () => {
				capturedOnChange!(mockRole2);
			});

			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);
		});

		it('does not open confirmation modal when no permissions have been changed', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('role-dropdown'));
			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');

			await act(async () => {
				capturedOnChange!(mockRole2);
			});

			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('renders ActionModal with confirm_permission_change action', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('action-modal'));
			expect(screen.getByTestId('action-modal')).toHaveAttribute(
				'data-action',
				'confirm_permission_change',
			);
		});

		it('updates PermissionsTable role id after role switch', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('permissions-table')).toHaveAttribute(
					'data-role-id',
					ROLE_1_ID,
				),
			);

			await act(async () => {
				capturedOnChange!(mockRole2);
			});

			await waitFor(() =>
				expect(screen.getByTestId('permissions-table')).toHaveAttribute(
					'data-role-id',
					ROLE_2_ID,
				),
			);
		});
	});

	// ─── Permission change confirmation modal ─────────────────────────────────
	describe('Permission change confirmation modal', () => {
		it('modal is closed on initial load', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('action-modal'));
			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('onCancel switches to the target role without saving', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			// Make permissions dirty then try to switch role
			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			// Cancel → should switch role without saving
			await act(async () => {
				capturedModalOnCancel!();
			});

			await waitFor(() =>
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-selected',
					'Editor',
				),
			);
			expect(updateRoleAPI).not.toHaveBeenCalled();
		});

		it('onCancel closes the modal', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				capturedModalOnCancel!();
			});

			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false'),
			);
		});

		it('onSuccess saves permissions then switches to the target role', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			// Make permissions dirty then open modal
			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			// Confirm → should save and then switch role
			await act(async () => {
				await capturedModalOnSuccess!();
			});

			await waitFor(() => expect(updateRoleAPI).toHaveBeenCalled());
			await waitFor(() =>
				expect(screen.getByTestId('role-dropdown')).toHaveAttribute(
					'data-selected',
					'Editor',
				),
			);
		});

		it('onSuccess saves without redirecting', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				await capturedModalOnSuccess!();
			});

			await waitFor(() => expect(updateRoleAPI).toHaveBeenCalled());
			expect(mockPush).not.toHaveBeenCalled();
		});

		it('onSuccess closes the modal', async () => {
			resolveRolesApiWith();
			resolveUpdateApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				await capturedModalOnSuccess!();
			});

			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false'),
			);
		});

		it('setIsOpen closes the modal when triggered', async () => {
			resolveRolesApiWith();
			render(<ManagePermissions {...defaultProps} />);
			await waitFor(() => screen.getByTestId('permissions-table'));

			await act(async () => {
				capturedGetPermissions!(updatedPermissions);
			});
			await act(async () => {
				capturedOnChange!(mockRole2);
			});
			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true'),
			);

			await act(async () => {
				capturedModalSetIsOpen!();
			});

			await waitFor(() =>
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false'),
			);
		});
	});
});
