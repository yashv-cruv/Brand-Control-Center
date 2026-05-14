import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/roles', () => ({
	getBrandUsersByRoleIdAPI: vi.fn(),
	getRoleDetailsAPI: vi.fn(),
	getRolesAPI: vi.fn(),
	updateRoleAPI: vi.fn(),
}));

// ─── Lodash debounce mock (passthrough for testing) ───────────────────────────
vi.mock('lodash', () => ({
	debounce: (fn: any) => fn,
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockBack = vi.fn();
const mockGeneratePath = vi.fn((path: string) => path);

vi.mock('@hooks/useBrandRouter', () => ({
	useBrandRouter: vi.fn(() => ({
		back: mockBack,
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
	default: ({ children, onClick, isDisable, icon, tag, to }: any) => {
		const getLabel = (c: any): string => {
			if (typeof c === 'string') return c.trim();
			if (Array.isArray(c))
				return c
					.filter((i) => typeof i === 'string')
					.join('')
					.trim();
			return '';
		};
		const label = icon ?? getLabel(children);
		return (
			<button
				onClick={onClick}
				disabled={!!isDisable}
				data-testid={`btn-${label}`}
				data-to={to}
				data-tag={tag}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall }: any) => <div data-testid={isSmall ? 'spinner-small' : 'spinner'} />,
}));

// ─── Form component mocks ─────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ onChange, onBlur, value, name, placeholder, type }: any) => (
		<input
			data-testid={`input-${name}`}
			name={name}
			type={type}
			onChange={onChange}
			onBlur={onBlur}
			value={value}
			placeholder={placeholder}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	default: ({ onChange, onBlur, value, name, placeholder }: any) => (
		<textarea
			data-testid={`textarea-${name}`}
			name={name}
			onChange={onChange}
			onBlur={onBlur}
			value={value}
			placeholder={placeholder}
		/>
	),
}));

// ─── Other component mocks ────────────────────────────────────────────────────
vi.mock('@components/PaginationButtons', () => ({
	default: ({
		currentPage,
		setCurrentPage,
		setPerPage,
	}: {
		currentPage: number;
		setCurrentPage: (page: number) => void;
		setPerPage: (limit: number) => void;
	}) => (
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

vi.mock('@components/forms/SearchInput', () => ({
	default: ({ onChange, value, placeholder }: any) => (
		<input
			data-testid='search-input'
			placeholder={placeholder}
			value={value}
			onChange={(e) => onChange(e.target.value)}
		/>
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	default: ({ isShown }: any) => (isShown ? <div data-testid='no-results' /> : null),
}));

// ─── Child component mocks (capture callbacks) ────────────────────────────────
let capturedOnSetItem: ((item: any, kind: any) => void) | null = null;

vi.mock('../../BrandUser/BrandUserTable', () => ({
	default: ({ data, onSetItem }: any) => {
		capturedOnSetItem = onSetItem;
		return <div data-testid='brand-user-table' data-count={data.length} />;
	},
}));

let capturedActionOnSuccess: (() => void) | null = null;

vi.mock('../../ActionModal', () => ({
	default: ({ action, isOpen, onSuccess }: any) => {
		capturedActionOnSuccess = onSuccess;
		return (
			<div data-testid='action-modal' data-action={action ?? ''} data-open={String(isOpen)} />
		);
	},
}));

let capturedChangeRoleUpdateList: (() => void) | null = null;
let capturedChangeRoleSetIsOpen: ((val: any) => void) | null = null;

vi.mock('../../ChangeRole', () => ({
	default: ({ isOpen, setIsOpen, updateList }: any) => {
		capturedChangeRoleSetIsOpen = setIsOpen;
		capturedChangeRoleUpdateList = updateList;
		return <div data-testid='change-role-drawer' data-open={String(isOpen)} />;
	},
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import EditRole from '../index';
import {
	getBrandUsersByRoleIdAPI,
	getRoleDetailsAPI,
	getRolesAPI,
	updateRoleAPI,
} from '@lib/api/roles';
import showNotification from '@components/extras/showNotification';

// ─── ID constants ─────────────────────────────────────────────────────────────
const ROLE_1_ID = crypto.randomUUID();
const ROLE_2_ID = crypto.randomUUID();
const USER_1_ID = crypto.randomUUID();
const USER_2_ID = crypto.randomUUID();

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockRoleDetails = {
	_id: ROLE_1_ID,
	role: 'Admin',
	description: 'Administrator role description',
	is_default: false,
	no_of_users: 3,
};

const mockUser = {
	user_id: USER_1_ID,
	email: 'user@example.com',
	role_key: 'admin',
	role_id: ROLE_1_ID,
	status: 1,
};

const mockRoles = [
	{
		_id: ROLE_1_ID,
		role: 'Admin',
		description: 'Admin role',
		is_default: false,
		no_of_users: 2,
		permissions: {},
	},
	{
		_id: ROLE_2_ID,
		role: 'Editor',
		description: 'Editor role',
		is_default: false,
		no_of_users: 1,
		permissions: {},
	},
];

const defaultProps = {
	roleId: ROLE_1_ID,
	onSetRoleName: vi.fn(),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveRoleDetailsApiWith = (details = mockRoleDetails) =>
	(getRoleDetailsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: details,
	});

const rejectRoleDetailsApi = () =>
	(getRoleDetailsAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const resolveUsersApiWith = (users = [mockUser], total = 1) =>
	(getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { users, pagination: { total } },
	});

const resolveUsersApiEmpty = () =>
	(getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { users: [], pagination: { total: 0 } },
	});

const rejectUsersApi = () =>
	(getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
		new Error('API Error'),
	);

const resolveRolesApiWith = () =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { roles: mockRoles },
	});

const resolveUpdateRoleApiWith = (details = mockRoleDetails) =>
	(updateRoleAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: details,
	});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('EditRole', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnSetItem = null;
		capturedActionOnSuccess = null;
		capturedChangeRoleUpdateList = null;
		capturedChangeRoleSetIsOpen = null;
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before role details resolve', () => {
			(getRoleDetailsAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the edit form during initial load', () => {
			(getRoleDetailsAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			expect(screen.queryByTestId('input-name')).not.toBeInTheDocument();
		});

		it('calls getRoleDetailsAPI on mount with roleId', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(getRoleDetailsAPI).toHaveBeenCalledWith({ role_id: ROLE_1_ID }),
			);
		});

		it('calls getBrandUsersByRoleIdAPI on mount with default pagination', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledWith({
					role_id: ROLE_1_ID,
					limit: 10,
					page_no: 1,
					query_string: null,
					sort_by: null,
					sort_dir: null,
				}),
			);
		});

		it('calls getRolesAPI on mount with limit 100', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(getRolesAPI).toHaveBeenCalledWith({ page_no: 1, limit: 100 }),
			);
		});

		it('calls onSetRoleName with the role name after details load', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(defaultProps.onSetRoleName).toHaveBeenCalledWith('Admin'));
		});
	});

	// ─── After data loads ─────────────────────────────────────────────────────
	describe('After data loads', () => {
		it('renders "Edit Role" heading', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('card-title')).toHaveTextContent('Edit Role'),
			);
		});

		it('renders "Manage Permissions" button', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('btn-Manage Permissions')).toBeInTheDocument(),
			);
		});

		it('populates the name field with the role name from API', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('input-name')).toHaveValue('Admin'));
		});

		it('populates the description field with the role description from API', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('textarea-description')).toHaveValue(
					'Administrator role description',
				),
			);
		});

		it('hides spinner after role details load', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('card-title'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('generates Manage Permissions path with the roleId', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Manage Permissions'));
			expect(mockGeneratePath).toHaveBeenCalledWith(expect.stringContaining(ROLE_1_ID));
		});
	});

	// ─── Error state ──────────────────────────────────────────────────────────
	describe('Error state', () => {
		it('keeps showing the loading spinner when role details API rejects', async () => {
			rejectRoleDetailsApi();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(getRoleDetailsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the user table when users API rejects', async () => {
			resolveRoleDetailsApiWith();
			rejectUsersApi();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('card-title'));
			expect(screen.queryByTestId('brand-user-table')).not.toBeInTheDocument();
		});
	});

	// ─── Form validation ──────────────────────────────────────────────────────
	describe('Form validation', () => {
		it('disables Save button when form is pristine (no changes)', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));
			expect(screen.getByTestId('btn-Save')).toBeDisabled();
		});

		it('enables Save button when form is valid and dirty', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));

			await userEvent.clear(screen.getByTestId('input-name'));
			await userEvent.type(screen.getByTestId('input-name'), 'New Role Name');

			await waitFor(() => expect(screen.getByTestId('btn-Save')).not.toBeDisabled());
		});

		it('disables Save button when name is cleared', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));

			await userEvent.clear(screen.getByTestId('input-name'));

			await waitFor(() => expect(screen.getByTestId('btn-Save')).toBeDisabled());
		});

		it('disables Save button when description is cleared', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('textarea-description'));

			await userEvent.clear(screen.getByTestId('textarea-description'));

			await waitFor(() => expect(screen.getByTestId('btn-Save')).toBeDisabled());
		});

		it('disables Save button when name contains only whitespace', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));

			await userEvent.clear(screen.getByTestId('input-name'));
			await userEvent.type(screen.getByTestId('input-name'), '   ');

			await waitFor(() => expect(screen.getByTestId('btn-Save')).toBeDisabled());
		});
	});

	// ─── Save action ──────────────────────────────────────────────────────────
	describe('Save action', () => {
		it('calls updateRoleAPI with the correct payload on save', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			resolveUpdateRoleApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));

			await userEvent.clear(screen.getByTestId('input-name'));
			await userEvent.type(screen.getByTestId('input-name'), 'Updated Role');
			await waitFor(() => expect(screen.getByTestId('btn-Save')).not.toBeDisabled());

			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(updateRoleAPI).toHaveBeenCalledWith({
					_id: ROLE_1_ID,
					role: 'Updated Role',
					description: 'Administrator role description',
				}),
			);
		});

		it('shows success notification after a successful save', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			resolveUpdateRoleApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('input-name'));

			await userEvent.clear(screen.getByTestId('input-name'));
			await userEvent.type(screen.getByTestId('input-name'), 'Updated Role');
			await userEvent.click(screen.getByTestId('btn-Save'));

			await waitFor(() =>
				expect(showNotification).toHaveBeenCalledWith(
					'Success!',
					'Role details has been updated successfully.',
				),
			);
		});

		it('does not call updateRoleAPI when Save button is disabled', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Save'));

			expect(screen.getByTestId('btn-Save')).toBeDisabled();
			expect(updateRoleAPI).not.toHaveBeenCalled();
		});
	});

	// ─── Cancel action ────────────────────────────────────────────────────────
	describe('Cancel action', () => {
		it('calls router.back() when Cancel is clicked', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Cancel'));

			await userEvent.click(screen.getByTestId('btn-Cancel'));

			expect(mockBack).toHaveBeenCalled();
		});
	});

	// ─── Assigned users – empty state ────────────────────────────────────────
	describe('Assigned users – empty state', () => {
		it('shows empty state message when no users are assigned', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(
					screen.getByText(
						(_, el) =>
							el?.tagName === 'P' &&
							(el.textContent?.includes('users to this role') ?? false),
					),
				).toBeInTheDocument(),
			);
		});

		it('shows "Invite User" button in the empty state', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('btn-Invite User')).toBeInTheDocument());
		});

		it('does not render BrandUserTable in empty state', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Invite User'));
			expect(screen.queryByTestId('brand-user-table')).not.toBeInTheDocument();
		});

		it('does not render search input in empty state', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Invite User'));
			expect(screen.queryByTestId('search-input')).not.toBeInTheDocument();
		});

		it('does not render PaginationButtons in empty state', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Invite User'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});

		it('shows empty state when users API rejects', async () => {
			resolveRoleDetailsApiWith();
			rejectUsersApi();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('btn-Invite User')).toBeInTheDocument());
		});
	});

	// ─── Assigned users – success state ──────────────────────────────────────
	describe('Assigned users – success state', () => {
		it('renders BrandUserTable when users are assigned', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('brand-user-table')).toBeInTheDocument());
		});

		it('passes correct user count to BrandUserTable', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith([mockUser, { ...mockUser, user_id: USER_2_ID }], 2);
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('brand-user-table')).toHaveAttribute('data-count', '2'),
			);
		});

		it('shows assigned users count label when users exist', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith([mockUser], 1);
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByText(/Assigned Users \(1\)/)).toBeInTheDocument(),
			);
		});

		it('renders PaginationButtons when users are assigned', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() =>
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument(),
			);
		});

		it('renders search input when users are assigned', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => expect(screen.getByTestId('search-input')).toBeInTheDocument());
		});

		it('does not show empty state message when users exist', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.queryByText(/You haven't added any users/)).not.toBeInTheDocument();
		});

		it('hides spinner after user data loads', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('sends query string to API when searching', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('search-input'));

			resolveUsersApiWith();
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'alice' },
				});
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));
			const lastCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(lastCall.query_string).toBe('alice');
		});

		it('resets page to 1 when search is triggered', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			// Advance to page 2
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));

			// Now search — page must reset to 1
			resolveUsersApiWith();
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'bob' },
				});
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(3));
			const lastCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[2][0];
			expect(lastCall.page_no).toBe(1);
		});

		it('shows NoResultsState when search returns no matches', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('search-input'));

			(getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { users: [], pagination: { total: 0 } },
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'notfound' },
				});
			});

			await waitFor(() => expect(screen.getByTestId('no-results')).toBeInTheDocument());
		});

		it('does not show NoResultsState when search input is empty', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
		});
	});

	// ─── Action Modal ─────────────────────────────────────────────────────────
	describe('Action Modal', () => {
		it('renders ActionModal closed on initial load', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('opens ActionModal with "remove" action when onSetItem fires', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: USER_1_ID }, 'remove');
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true');
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-action', 'remove');
			});
		});

		it('does not open ActionModal for the change_role action', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: USER_1_ID }, 'change_role');
			});

			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('re-fetches users with default pagination after action modal onSuccess', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: USER_1_ID }, 'remove');
			});

			resolveUsersApiWith();
			await act(async () => {
				capturedActionOnSuccess!();
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));
			const lastCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(lastCall.page_no).toBe(1);
		});
	});

	// ─── Change Role Drawer ───────────────────────────────────────────────────
	describe('Change Role Drawer', () => {
		it('renders ChangeRoleDrawer closed on initial load', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('change-role-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('opens ChangeRoleDrawer when change_role action fires', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: USER_1_ID }, 'change_role');
			});

			await waitFor(() =>
				expect(screen.getByTestId('change-role-drawer')).toHaveAttribute(
					'data-open',
					'true',
				),
			);
		});

		it('closes ChangeRoleDrawer when setIsOpen is called with null', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: USER_1_ID }, 'change_role');
			});
			await waitFor(() =>
				expect(screen.getByTestId('change-role-drawer')).toHaveAttribute(
					'data-open',
					'true',
				),
			);

			await act(async () => {
				capturedChangeRoleSetIsOpen!(null);
			});

			await waitFor(() =>
				expect(screen.getByTestId('change-role-drawer')).toHaveAttribute(
					'data-open',
					'false',
				),
			);
		});

		it('re-fetches users after ChangeRoleDrawer updateList callback fires', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			resolveUsersApiWith();
			await act(async () => {
				capturedChangeRoleUpdateList!();
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances to page 2 when Next is clicked', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when per-page is changed', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets page to 1 when per-page is changed', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiWith();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			// Advance to page 2
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(2));

			// Change per-page → page must reset to 1
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(getBrandUsersByRoleIdAPI).toHaveBeenCalledTimes(3));
			const thirdCall = (getBrandUsersByRoleIdAPI as ReturnType<typeof vi.fn>).mock
				.calls[2][0];
			expect(thirdCall.page_no).toBe(1);
		});

		it('does not render PaginationButtons when there are no users', async () => {
			resolveRoleDetailsApiWith();
			resolveUsersApiEmpty();
			resolveRolesApiWith();
			render(<EditRole {...defaultProps} />);
			await waitFor(() => screen.getByTestId('btn-Invite User'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});
	});
});
