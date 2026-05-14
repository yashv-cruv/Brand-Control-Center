import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupMembersTable from '../GroupMembersTable';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	updateLoopAPI: vi.fn(),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: vi.fn((_type: string, nickname: string) => `https://example.com/${nickname}`),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		removeGroupMember: {
			title: 'Remove Member',
			description: 'Are you sure you want to remove this member?',
			confirmLabel: 'Remove',
		},
	},
}));

// ─── Sortable data hook mock ──────────────────────────────────────────────────
vi.mock('@hooks/useSortableData', () => ({
	__esModule: true,
	default: vi.fn((items: any[]) => ({
		sortedItems: items,
		sortConfig: null,
		requestSort: vi.fn(),
	})),
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockClipboardCopy = vi.fn();

vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
		isDisable,
		href,
		target,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		icon?: string;
		isDisable?: boolean;
		href?: string;
		target?: string;
		color?: string;
		isLight?: boolean;
		rounded?: number;
		tag?: string;
		rel?: string;
	}) => (
		<button data-testid={`button-${icon ?? 'default'}`} disabled={isDisable} onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
	DropdownItem: ({ children, isDivider }: { children?: React.ReactNode; isDivider?: boolean }) =>
		isDivider ? <hr /> : <div>{children}</div>,
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
let capturedOnProceed: ((id: any) => void) | null = null;
let capturedOnClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onProceed,
		onClose,
		items,
		isLoading,
	}: {
		isOpen: boolean;
		config: any;
		items: any;
		isLoading: boolean;
		onClose: () => void;
		onProceed: (id: any) => void;
	}) => {
		capturedOnProceed = onProceed;
		capturedOnClose = onClose;
		return isOpen ? (
			<div data-testid='remove-member-modal'>
				<span data-testid='modal-member-id'>{items?.id}</span>
				{isLoading && <span data-testid='modal-loading'>loading</span>}
				<button data-testid='modal-confirm' onClick={() => onProceed(items?.id)}>
					Confirm
				</button>
				<button data-testid='modal-close' onClick={onClose}>
					Close
				</button>
			</div>
		) : null;
	},
}));

vi.mock('@common/partial/TableCellWithAvatar', () => ({
	__esModule: true,
	default: ({
		title,
		titlePrefix,
		subTitle,
	}: {
		title?: string;
		titlePrefix?: string;
		subTitle?: string;
		avatarImage?: any;
		redirectTo?: string;
		toolTipText?: string;
		hasTextTruncate?: boolean;
	}) => (
		<div data-testid='table-cell-avatar'>
			{title && (
				<span data-testid='cell-title'>
					{titlePrefix}
					{title}
				</span>
			)}
			{subTitle && <span data-testid='cell-subtitle'>{subTitle}</span>}
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { updateLoopAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';

const mockUpdateLoopAPI = updateLoopAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockTrack = vi.fn();

const makeMember = (overrides: Partial<any> = {}): any => ({
	member_id: 'mem-1',
	name: 'Test Member',
	nickname: 'testmember',
	is_active_user: true,
	is_avatar: false,
	profile_image: 'http://example.com/avatar.jpg',
	profile_image_s: 'http://example.com/avatar_s.jpg',
	share_url: 'https://example.com/testmember',
	is_brand_system_user: false,
	bio: '',
	...overrides,
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupMembersTable', () => {
	const mockSetPaginationConfig = vi.fn();
	const mockMemberRemoved = vi.fn();

	const defaultProps = {
		data: [] as any[],
		totalMembersCount: 0,
		groupId: 'group-1',
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
		memberRemoved: mockMemberRemoved,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnProceed = null;
		capturedOnClose = null;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders Name column header', () => {
			render(<GroupMembersTable {...defaultProps} />);
			expect(screen.getByText('Name')).toBeInTheDocument();
		});

		it('renders sort icon on Name column', () => {
			render(<GroupMembersTable {...defaultProps} />);
			expect(screen.getByTestId('custom-sort')).toBeInTheDocument();
		});
	});

	// ─── Member rows ──────────────────────────────────────────────────────────
	describe('Member rows', () => {
		it('renders a row for each member', () => {
			const data = [
				makeMember({ member_id: 'mem-1', nickname: 'alice' }),
				makeMember({ member_id: 'mem-2', nickname: 'bob' }),
			];
			render(<GroupMembersTable {...defaultProps} data={data} totalMembersCount={2} />);
			expect(screen.getByText('@alice')).toBeInTheDocument();
			expect(screen.getByText('@bob')).toBeInTheDocument();
		});

		it('renders empty table when no members', () => {
			render(<GroupMembersTable {...defaultProps} data={[]} />);
			const rows = screen.queryAllByRole('row');
			expect(rows).toHaveLength(1);
		});

		it('renders mobile number for inactive user with mobile', () => {
			const member = makeMember({
				is_active_user: false,
				mobile: '1234567890',
			});
			render(<GroupMembersTable {...defaultProps} data={[member]} totalMembersCount={1} />);
			expect(screen.getByText('+1234567890')).toBeInTheDocument();
		});

		it('renders email for inactive user without mobile', () => {
			const member = makeMember({
				is_active_user: false,
				mobile: undefined,
				email: 'test@example.com',
			});
			render(<GroupMembersTable {...defaultProps} data={[member]} totalMembersCount={1} />);
			expect(screen.getByText('test@example.com')).toBeInTheDocument();
		});
	});

	// ─── Remove member modal ──────────────────────────────────────────────────
	describe('Remove member modal', () => {
		it('does not show remove modal initially', () => {
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			expect(screen.queryByTestId('remove-member-modal')).not.toBeInTheDocument();
		});

		it('opens remove modal when Remove as Member is clicked', () => {
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			expect(screen.getByTestId('remove-member-modal')).toBeInTheDocument();
		});

		it('calls updateLoopAPI with member id payload when removal is confirmed', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-confirm'));
			});
			expect(mockUpdateLoopAPI).toHaveBeenCalledWith(
				expect.objectContaining({ members_removed: ['mem-1'] }),
				'group-1',
			);
		});

		it('calls memberRemoved callback after successful removal', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={2} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-confirm'));
			});
			expect(mockMemberRemoved).toHaveBeenCalledWith('mem-1');
		});

		it('closes modal when close button is clicked', async () => {
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			expect(screen.getByTestId('remove-member-modal')).toBeInTheDocument();
			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-close'));
			});
			expect(screen.queryByTestId('remove-member-modal')).not.toBeInTheDocument();
		});

		it('remove button is disabled when hasPermission("group_members", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'group_members' && action === 'delete') return false;
				return true;
			});
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			const removeButton = screen.getByText('Remove as Member').closest('button');
			expect(removeButton).toBeDisabled();
		});
	});

	// ─── Analytics ────────────────────────────────────────────────────────────
	describe('Analytics tracking', () => {
		it('tracks CollaboratorRemoved event on confirm removal', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={2} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-confirm'));
			});
			expect(mockTrack).toHaveBeenCalledWith('CollaboratorRemoved', {
				user_name: 'testmember',
			});
		});

		it('tracks ProfileViewed event when View Profile is clicked', () => {
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			fireEvent.click(screen.getByText('View Profile'));
			expect(mockTrack).toHaveBeenCalledWith('ProfileViewed', { user_name: 'Test Member' });
		});
	});

	// ─── Share member profile ─────────────────────────────────────────────────
	describe('Share member profile', () => {
		it('copies member share URL to clipboard when Share is clicked', async () => {
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={1} />,
			);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/testmember');
		});
	});

	// ─── Reset pagination on last member removal ──────────────────────────────
	describe('Pagination reset', () => {
		it('calls setPaginationConfig with default config when last visible member is removed but more exist', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupMembersTable {...defaultProps} data={[makeMember()]} totalMembersCount={5} />,
			);
			fireEvent.click(screen.getByText('Remove as Member'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-confirm'));
			});
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ pageNo: 1, limit: 10 }),
			);
		});
	});
});
