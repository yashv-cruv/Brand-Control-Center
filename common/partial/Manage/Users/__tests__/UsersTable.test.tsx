import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import UsersTable from '../UsersTable';

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	onImageError: vi.fn(),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Asset mocks ──────────────────────────────────────────────────────────────
vi.mock('@assets/images/user-placeholder.png', () => ({
	__esModule: true,
	default: 'user-placeholder.png',
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockClipboardCopy = vi.fn();

vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
}));

// ─── Sub-component mocks (CommunityCreated, LoopCreated) ──────────────────────
vi.mock('@common/partial/Manage/Users/CommunityCreated', () => ({
	__esModule: true,
	default: ({
		createdCommunities,
	}: {
		createdCommunities: boolean;
		setCreatedCommunities: (v: boolean) => void;
		userId: string | null;
		listType: string | null;
	}) =>
		createdCommunities ? (
			<div data-testid='community-created-modal'>CommunityCreated</div>
		) : null,
}));

vi.mock('@common/partial/Manage/Users/LoopCreated', () => ({
	__esModule: true,
	default: ({
		createdLoops,
	}: {
		createdLoops: boolean;
		setCreatedLoops: (v: boolean) => void;
		userId: string | null;
		listType: string | null;
	}) => (createdLoops ? <div data-testid='loop-created-modal'>LoopCreated</div> : null),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		'aria-label': ariaLabel,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		rounded?: number;
		className?: string;
		'aria-label'?: string;
	}) => {
		const label =
			typeof children === 'string' && children.trim()
				? children.trim()
				: (ariaLabel ?? 'btn');
		return (
			<button data-testid={`button-${label}`} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode; direction?: string }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children: React.ReactNode; hasIcon?: boolean }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
	DropdownItem: ({
		children,
		isDivider,
		onClick,
		className,
	}: {
		children?: React.ReactNode;
		isDivider?: boolean;
		onClick?: () => void;
		className?: string;
	}) =>
		isDivider ? (
			<hr data-testid='dropdown-divider' />
		) : (
			<div data-testid='dropdown-item' onClick={onClick}>
				{children}
			</div>
		),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		className,
	}: {
		icon: string;
		className?: string;
		size?: string;
		forceFamily?: string;
	}) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src }: { src: string; size?: number; placeholder?: string; onError?: any }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

vi.mock('@components/bootstrap/Badge', () => ({
	__esModule: true,
	default: ({
		children,
		color,
		isLight,
		className,
	}: {
		children?: React.ReactNode;
		color?: string;
		isLight?: boolean;
		className?: string;
	}) => <span data-testid={`badge-${color}`}>{children}</span>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import showNotification from '@components/extras/showNotification';

const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const makeUser = (overrides: Partial<any> = {}): any => ({
	member_id: 'user-1',
	name: 'John Doe',
	nickname: 'johndoe',
	email: 'john@example.com',
	phone: '1234567890',
	is_avatar: false,
	profile_image: 'http://example.com/avatar.jpg',
	profile_image_s: 'http://example.com/avatar_s.jpg',
	is_brand_system_user: false,
	share_url: 'https://example.com/john',
	user_type: 2,
	no_of_community_created: 3,
	no_of_community_joined: 5,
	no_loop_created: 2,
	no_of_loop_joined: 4,
	no_of_post_created: 10,
	brand: { brand_id: 1, brand_slug: 'test' },
	...overrides,
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	manageUserType: 0,
	loopCollaborator: false,
	communityMember: false,
	communityBuilder: false,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UsersTable', () => {
	const mockSetPaginationConfig = vi.fn();
	const mockHandleRemove = vi.fn();

	const defaultProps = {
		filteredUsers: [] as any[],
		handleRemove: mockHandleRemove,
		viewType: 0,
		setPaginationConfig: mockSetPaginationConfig,
		paginationConfig: mockPaginationConfig,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Table headers – viewType 0 ───────────────────────────────────────────
	describe('Table headers (viewType 0)', () => {
		it('renders "Name" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Name')).toBeInTheDocument();
		});

		it('renders "Type" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Type')).toBeInTheDocument();
		});

		it('renders "Contact" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Contact')).toBeInTheDocument();
		});

		it('renders "Communities" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Communities')).toBeInTheDocument();
		});

		it('renders "Groups" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
		});

		it('renders "Post" column header', () => {
			render(<UsersTable {...defaultProps} />);
			expect(screen.getByText('Post')).toBeInTheDocument();
		});
	});

	// ─── Table headers – viewType 1 ───────────────────────────────────────────
	describe('Table headers (viewType 1)', () => {
		it('renders "Community Created" column header', () => {
			render(<UsersTable {...defaultProps} viewType={1} />);
			expect(screen.getByText('Community Created')).toBeInTheDocument();
		});

		it('does not render "Type" column header', () => {
			render(<UsersTable {...defaultProps} viewType={1} />);
			expect(screen.queryByText('Type')).not.toBeInTheDocument();
		});
	});

	// ─── Table headers – viewType 2 ───────────────────────────────────────────
	describe('Table headers (viewType 2)', () => {
		it('renders "Community Joined" column header', () => {
			render(<UsersTable {...defaultProps} viewType={2} />);
			expect(screen.getByText('Community Joined')).toBeInTheDocument();
		});

		it('does not render "Contact" column header', () => {
			render(<UsersTable {...defaultProps} viewType={2} />);
			expect(screen.queryByText('Contact')).not.toBeInTheDocument();
		});
	});

	// ─── Table headers – viewType 3 ───────────────────────────────────────────
	describe('Table headers (viewType 3)', () => {
		it('renders "Groups Joined" column header', () => {
			render(<UsersTable {...defaultProps} viewType={3} />);
			expect(screen.getByText('Groups Joined')).toBeInTheDocument();
		});

		it('renders "Groups Created" column header', () => {
			render(<UsersTable {...defaultProps} viewType={3} />);
			expect(screen.getByText('Groups Created')).toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows "No data found" when filteredUsers is empty', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[]} />);
			expect(screen.getByText('No data found')).toBeInTheDocument();
		});

		it('does not show "No data found" when filteredUsers has data', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.queryByText('No data found')).not.toBeInTheDocument();
		});
	});

	// ─── Sort icons ───────────────────────────────────────────────────────────
	describe('Sort icons', () => {
		it('renders sort icons on sortable columns', () => {
			render(<UsersTable {...defaultProps} />);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Row rendering ────────────────────────────────────────────────────────
	describe('Row rendering', () => {
		it('renders user name', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('renders user nickname with @ prefix', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('@johndoe')).toBeInTheDocument();
		});

		it('renders user email in contact cell', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('john@example.com')).toBeInTheDocument();
		});

		it('renders phone with + prefix when present', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('+1234567890')).toBeInTheDocument();
		});

		it('renders "--" when email is missing', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser({ email: '' })]} />);
			const dashCells = screen.getAllByText('--');
			expect(dashCells.length).toBeGreaterThan(0);
		});

		it('renders "--" when phone is null', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser({ phone: null })]} />);
			const dashCells = screen.getAllByText('--');
			expect(dashCells.length).toBeGreaterThan(0);
		});

		it('renders Creator badge for user_type 2', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser({ user_type: 2 })]} />);
			expect(screen.getByText(/Creator/)).toBeInTheDocument();
		});

		it('renders Brand Owner badge for user_type 1', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser({ user_type: 1 })]} />);
			expect(screen.getByText(/Brand Owner/)).toBeInTheDocument();
		});

		it('renders "--" for unknown user_type', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser({ user_type: 0 })]} />);
			const dashCells = screen.getAllByText('--');
			expect(dashCells.length).toBeGreaterThan(0);
		});

		it('renders a row for each user', () => {
			render(
				<UsersTable
					{...defaultProps}
					filteredUsers={[
						makeUser({ member_id: 'user-1', name: 'Alice' }),
						makeUser({ member_id: 'user-2', name: 'Bob', nickname: 'bob' }),
					]}
				/>,
			);
			expect(screen.getByText('Alice')).toBeInTheDocument();
			expect(screen.getByText('Bob')).toBeInTheDocument();
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Sorting', () => {
		it('calls setPaginationConfig with sortBy="users" and sortDir="asc" when Name is clicked first time', () => {
			render(<UsersTable {...defaultProps} />);
			fireEvent.click(screen.getByText('Name').closest('th')!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'users', sortDir: 'asc' }),
			);
		});

		it('calls setPaginationConfig with sortDir="desc" when Name is clicked while already asc', () => {
			render(
				<UsersTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'users', sortDir: 'asc' }}
				/>,
			);
			fireEvent.click(screen.getByText('Name').closest('th')!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'users', sortDir: 'desc' }),
			);
		});

		it('clears sort when Name is clicked a third time (while desc)', () => {
			render(
				<UsersTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'users', sortDir: 'desc' }}
				/>,
			);
			fireEvent.click(screen.getByText('Name').closest('th')!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('does not call setPaginationConfig when Contact header is clicked', () => {
			render(<UsersTable {...defaultProps} />);
			fireEvent.click(screen.getByText('Contact').closest('th')!);
			expect(mockSetPaginationConfig).not.toHaveBeenCalled();
		});
	});

	// ─── Action menu ──────────────────────────────────────────────────────────
	describe('Action menu', () => {
		it('renders dropdown for each user row', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByTestId('dropdown')).toBeInTheDocument();
		});

		it('renders "View Profile" action item', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('View Profile')).toBeInTheDocument();
		});

		it('renders "Share" action item', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			expect(screen.getByTestId('icon-Share')).toBeInTheDocument();
		});

		it('copies share_url to clipboard and shows notification when Share is clicked', () => {
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			const shareItem = screen
				.getByTestId('icon-Share')
				.closest('[data-testid="dropdown-item"]')!;
			fireEvent.click(shareItem);
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/john');
			expect(mockShowNotification).toHaveBeenCalledWith('Copied', 'Profile URL copied!');
		});

		it('opens user profile in new window when View Profile is clicked', () => {
			const mockWindowOpen = vi.spyOn(window, 'open').mockImplementation(() => null);
			render(<UsersTable {...defaultProps} filteredUsers={[makeUser()]} />);
			fireEvent.click(screen.getByText('View Profile'));
			expect(mockWindowOpen).toHaveBeenCalledWith('https://example.com/john');
			mockWindowOpen.mockRestore();
		});

		it('does not render "Remove" action for viewType 0', () => {
			render(<UsersTable {...defaultProps} viewType={0} filteredUsers={[makeUser()]} />);
			expect(screen.queryByText('Remove')).not.toBeInTheDocument();
		});

		it('renders "Remove" action for viewType 1', () => {
			render(<UsersTable {...defaultProps} viewType={1} filteredUsers={[makeUser()]} />);
			expect(screen.getByText('Remove')).toBeInTheDocument();
		});

		it('calls handleRemove with user member_id when Remove is clicked', () => {
			render(<UsersTable {...defaultProps} viewType={1} filteredUsers={[makeUser()]} />);
			fireEvent.click(screen.getByText('Remove'));
			expect(mockHandleRemove).toHaveBeenCalledWith('user-1');
		});
	});

	// ─── Clickable cells – viewType 1 ────────────────────────────────────────
	describe('Clickable cells (viewType 1)', () => {
		it('opens CommunityCreatedModal when community created count is clicked', () => {
			render(
				<UsersTable
					{...defaultProps}
					viewType={1}
					filteredUsers={[makeUser({ no_of_community_created: 3 })]}
				/>,
			);
			// Find the clickable community count (3)
			const clickableSpan = screen.getByText('3');
			fireEvent.click(clickableSpan);
			expect(screen.getByTestId('community-created-modal')).toBeInTheDocument();
		});

		it('does not open CommunityCreatedModal when community created count is 0', () => {
			render(
				<UsersTable
					{...defaultProps}
					viewType={1}
					filteredUsers={[makeUser({ no_of_community_created: 0 })]}
				/>,
			);
			expect(screen.queryByTestId('community-created-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Clickable cells – viewType 2 ────────────────────────────────────────
	describe('Clickable cells (viewType 2)', () => {
		it('opens CommunityCreatedModal when community joined count is clicked', () => {
			render(
				<UsersTable
					{...defaultProps}
					viewType={2}
					filteredUsers={[makeUser({ no_of_community_joined: 5 })]}
				/>,
			);
			const clickableSpan = screen.getByText('5');
			fireEvent.click(clickableSpan);
			expect(screen.getByTestId('community-created-modal')).toBeInTheDocument();
		});
	});

	// ─── Clickable cells – viewType 3 ────────────────────────────────────────
	describe('Clickable cells (viewType 3)', () => {
		it('opens LoopCreatedModal when groups joined count is clicked', () => {
			render(
				<UsersTable
					{...defaultProps}
					viewType={3}
					filteredUsers={[makeUser({ no_of_loop_joined: 4, no_loop_created: 2 })]}
				/>,
			);
			// Groups joined count
			const joinedSpan = screen.getByText('4');
			fireEvent.click(joinedSpan);
			expect(screen.getByTestId('loop-created-modal')).toBeInTheDocument();
		});

		it('opens LoopCreatedModal when groups created count is clicked', () => {
			render(
				<UsersTable
					{...defaultProps}
					viewType={3}
					filteredUsers={[makeUser({ no_of_loop_joined: 4, no_loop_created: 2 })]}
				/>,
			);
			// Groups created count
			const createdSpan = screen.getByText('2');
			fireEvent.click(createdSpan);
			expect(screen.getByTestId('loop-created-modal')).toBeInTheDocument();
		});
	});
});
