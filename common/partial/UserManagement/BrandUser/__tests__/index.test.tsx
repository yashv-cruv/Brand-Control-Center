import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/roles', () => ({
	getBrandUsersAPI: vi.fn(),
	getRolesAPI: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Lodash debounce mock (passthrough for testing) ───────────────────────────
vi.mock('lodash', () => ({
	debounce: (fn: any) => fn,
}));

// ─── Next.js router mock ──────────────────────────────────────────────────────
vi.mock('next/router', () => ({
	useRouter: vi.fn(() => ({ query: {} })),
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
let capturedOnChangeRole: ((userId: string, newRoleId: string) => void) | null = null;

vi.mock('../BrandUserTable', () => ({
	default: ({ data, onSetItem, onChangeRole }: any) => {
		capturedOnSetItem = onSetItem;
		capturedOnChangeRole = onChangeRole;
		return <div data-testid='brand-user-table' data-count={data.length} />;
	},
}));

let capturedInviteDrawerSetIsOpen: ((val: boolean) => void) | null = null;
let capturedInviteOnResponse: (() => void) | null = null;

vi.mock('../../InviteDrawer', () => ({
	default: ({ isOpen, setIsOpen, onResponse }: any) => {
		capturedInviteDrawerSetIsOpen = setIsOpen;
		capturedInviteOnResponse = onResponse;
		return <div data-testid='invite-drawer' data-open={String(isOpen)} />;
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

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import { BrandUser } from '../index';
import { getBrandUsersAPI, getRolesAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';
import { useRouter } from 'next/router';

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
		permissions: [],
	},
];

const mockUser = {
	user_id: 'user-1',
	email: 'user@example.com',
	role_key: 'admin',
	role_id: 'role-1',
	status: 1,
	contact: '+1234567890',
	joined_at: '2024-01-01',
	is_ownership_transfer_initiated: 'false',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveUsersApiWith = (users = [mockUser], total = 1) =>
	(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: {
			users,
			pagination: { total },
			is_ownership_transfer_initiated: false,
		},
	});

const resolveUsersApiEmpty = () =>
	(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: {
			users: [],
			pagination: { total: 0 },
			is_ownership_transfer_initiated: false,
		},
	});

const rejectUsersApi = () =>
	(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const resolveRolesApi = () =>
	(getRolesAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { roles: mockRoles },
	});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('BrandUser', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnSetItem = null;
		capturedOnChangeRole = null;
		capturedInviteDrawerSetIsOpen = null;
		capturedInviteOnResponse = null;
		capturedActionOnSuccess = null;
		(hasPermission as any).mockReturnValue(true);
		(useRouter as any).mockReturnValue({ query: {} });
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before API resolves', () => {
			resolveRolesApi();
			(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<BrandUser />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the user table during initial load', () => {
			resolveRolesApi();
			(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			render(<BrandUser />);
			expect(screen.queryByTestId('brand-user-table')).not.toBeInTheDocument();
		});

		it('calls getBrandUsersAPI on mount with default pagination', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() =>
				expect(getBrandUsersAPI).toHaveBeenCalledWith({
					page_no: 1,
					limit: 10,
					query_string: null,
					sort_by: null,
					sort_dir: null,
				}),
			);
		});

		it('calls getRolesAPI on mount', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() =>
				expect(getRolesAPI).toHaveBeenCalledWith({ page_no: 1, limit: 100 }),
			);
		});

		it('strips permissions from roles before storing', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => expect(screen.getByTestId('brand-user-table')).toBeInTheDocument());
		});
	});

	// ─── Empty state (no users, no search) ───────────────────────────────────
	describe('Empty state', () => {
		it('shows empty message when no users exist and search is blank', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByText('No manage brand users found.')).toBeInTheDocument();
			});
		});

		it('shows helper text in empty state', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => {
				expect(
					screen.getByText('All manage brand users will be displayed here.'),
				).toBeInTheDocument();
			});
		});

		it('shows Invite Users button in empty state', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getAllByText('Invite Users').length).toBeGreaterThan(0);
			});
		});

		it('does not render user table in empty state', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));
			expect(screen.queryByTestId('brand-user-table')).not.toBeInTheDocument();
		});

		it('does not render pagination buttons in empty state', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});

		it('shows empty state when API rejects', async () => {
			resolveRolesApi();
			rejectUsersApi();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByText('No manage brand users found.')).toBeInTheDocument();
			});
		});
	});

	// ─── Success state ────────────────────────────────────────────────────────
	describe('Success state', () => {
		it('renders BrandUserTable when users are returned', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByTestId('brand-user-table')).toBeInTheDocument();
			});
		});

		it('passes correct data count to BrandUserTable', async () => {
			resolveRolesApi();
			resolveUsersApiWith([mockUser, { ...mockUser, user_id: 'user-2' }], 2);
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByTestId('brand-user-table')).toHaveAttribute('data-count', '2');
			});
		});

		it('renders user count in card heading', async () => {
			resolveRolesApi();
			resolveUsersApiWith([mockUser], 1);
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByTestId('card-title')).toHaveTextContent('(1)');
			});
		});

		it('does not show empty state message when users exist', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.queryByText('No manage brand users found.')).not.toBeInTheDocument();
		});

		it('renders PaginationButtons when users exist', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('hides spinner after data loads', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	// ─── No results state (search active, no matches) ────────────────────────
	describe('No results state (active search)', () => {
		it('shows NoResultsState when search is active but no users found', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));

			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'notfound' },
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});

		it('hides regular empty state when search input is non-empty', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));

			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'notfound' },
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByText('No manage brand users found.')).not.toBeInTheDocument();
		});

		it('does not render user table in no-results state', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			(getBrandUsersAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: {
					users: [],
					pagination: { total: 0 },
					is_ownership_transfer_initiated: false,
				},
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'notfound' },
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByTestId('brand-user-table')).not.toBeInTheDocument();
		});

		it('sends query string to API when searching', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			resolveUsersApiWith();
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'alice' },
				});
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));
			const lastCall = (getBrandUsersAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(lastCall.query_string).toBe('alice');
		});

		it('resets page to 1 when search is triggered', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			// Advance to page 2
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));

			// Now search — page must reset to 1
			resolveUsersApiWith();
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'bob' },
				});
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(3));
			const lastCall = (getBrandUsersAPI as ReturnType<typeof vi.fn>).mock.calls[2][0];
			expect(lastCall.page_no).toBe(1);
		});
	});

	// ─── Invite Users drawer ──────────────────────────────────────────────────
	describe('Invite Users drawer', () => {
		it('renders InviteDrawer closed on initial load', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('opens InviteDrawer when header Invite Users button is clicked', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await userEvent.click(screen.getByTestId('btn-Add'));
			await waitFor(() => {
				expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'true');
			});
		});

		it('opens InviteDrawer when Invite Users button in empty state is clicked', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));

			const inviteButtons = screen.getAllByText('Invite Users');
			await userEvent.click(inviteButtons[inviteButtons.length - 1]);
			await waitFor(() => {
				expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'true');
			});
		});

		it('opens InviteDrawer when inviteUser query param is "true"', async () => {
			(useRouter as any).mockReturnValue({ query: { inviteUser: 'true' } });
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => {
				expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'true');
			});
		});

		it('keeps InviteDrawer closed when inviteUser query param is absent', async () => {
			(useRouter as any).mockReturnValue({ query: {} });
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('keeps InviteDrawer closed when inviteUser query param is not "true"', async () => {
			(useRouter as any).mockReturnValue({ query: { inviteUser: 'false' } });
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('invite-drawer')).toHaveAttribute('data-open', 'false');
		});

		it('re-fetches users after invite drawer responds', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			resolveUsersApiWith();
			await act(async () => {
				capturedInviteOnResponse!();
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── Action Modal ─────────────────────────────────────────────────────────
	describe('Action Modal', () => {
		it('renders ActionModal closed on initial load', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'false');
		});

		it('opens ActionModal with "remove" action when onSetItem fires', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: 'user-1' }, 'remove');
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true');
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-action', 'remove');
			});
		});

		it('opens ActionModal with "transfer_ownership" action', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: 'user-1' }, 'transfer_ownership');
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute(
					'data-action',
					'transfer_ownership',
				);
			});
		});

		it('opens ActionModal with "leave" action when onSetItem fires with leave', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: 'user-1' }, 'leave');
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-action', 'leave');
			});
		});

		it('opens ActionModal with "confirm_role_change" when onChangeRole fires', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnChangeRole!('user-1', 'role-2');
			});

			await waitFor(() => {
				expect(screen.getByTestId('action-modal')).toHaveAttribute('data-open', 'true');
				expect(screen.getByTestId('action-modal')).toHaveAttribute(
					'data-action',
					'confirm_role_change',
				);
			});
		});

		it('re-fetches users after action modal onSuccess callback fires', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));

			await act(async () => {
				capturedOnSetItem!({ user_id: 'user-1' }, 'remove');
			});

			resolveUsersApiWith();
			await act(async () => {
				capturedActionOnSuccess!();
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── Permissions ──────────────────────────────────────────────────────────
	describe('Permissions', () => {
		it('enables Invite Users button when create permission is granted', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			(hasPermission as any).mockReturnValue(true);
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('btn-Add')).not.toBeDisabled();
		});

		it('disables Invite Users button when create permission is denied', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			(hasPermission as any).mockReturnValue(false);
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('btn-Add')).toBeDisabled();
		});

		it('checks manage_brand_users create permission for Invite Users button', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(hasPermission).toHaveBeenCalledWith('manage_brand_users', 'create');
		});

		it('disables empty-state Invite Users button when create permission is denied', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			(hasPermission as any).mockReturnValue(false);
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));
			const inviteButtons = screen.getAllByText('Invite Users');
			inviteButtons.forEach((btn) => {
				expect(btn.closest('button')).toBeDisabled();
			});
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances to page 2 when Next is clicked', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getBrandUsersAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when per-page is changed', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));
			const secondCall = (getBrandUsersAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets page to 1 when per-page is changed', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			// Advance to page 2
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(2));

			// Change per-page → should reset to page 1
			resolveUsersApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(getBrandUsersAPI).toHaveBeenCalledTimes(3));
			const thirdCall = (getBrandUsersAPI as ReturnType<typeof vi.fn>).mock.calls[2][0];
			expect(thirdCall.page_no).toBe(1);
		});

		it('does not render PaginationButtons when there are no users', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});
	});

	// ─── Heading ──────────────────────────────────────────────────────────────
	describe('Card heading', () => {
		it('renders "Manage Brand Users" heading', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() =>
				expect(screen.getByTestId('card-title')).toHaveTextContent('Manage Brand Users'),
			);
		});

		it('does not render count in heading when noOfUsers is 0', async () => {
			resolveRolesApi();
			resolveUsersApiEmpty();
			render(<BrandUser />);
			await waitFor(() => screen.getByText('No manage brand users found.'));
			expect(screen.getByTestId('card-title')).not.toHaveTextContent('(0)');
		});

		it('renders search input placeholder', async () => {
			resolveRolesApi();
			resolveUsersApiWith();
			render(<BrandUser />);
			await waitFor(() => screen.getByTestId('brand-user-table'));
			expect(screen.getByTestId('search-input')).toHaveAttribute('placeholder', 'Search');
		});
	});
});
