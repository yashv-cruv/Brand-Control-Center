import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupsTable from '../GroupsTable';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	deleteLoopAPI: vi.fn(),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/dateAndTimeFormatter', () => ({
	__esModule: true,
	formatDate: vi.fn(() => '01 Jan, 2024'),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteGroup: {
			title: 'Delete Group',
			message: 'Are you sure you want to delete this group?',
			confirmLabel: 'Delete',
		},
	},
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockPush = vi.fn();
const mockGeneratePath = vi.fn((path: string) => `/${path}`);

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		push: mockPush,
		generatePath: mockGeneratePath,
		query: {},
	}),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				groups: { path: 'manage/groups' },
				posts: { path: 'manage/posts' },
			},
		},
	},
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockClipboardCopy = vi.fn();

vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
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

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
		isDisable,
		'aria-label': ariaLabel,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		icon?: string;
		isDisable?: boolean;
		'aria-label'?: string;
		color?: string;
		tag?: string;
		to?: string;
		className?: string;
		isLight?: boolean;
		isLink?: boolean;
		rounded?: number;
	}) => (
		<button
			aria-label={ariaLabel}
			data-testid={ariaLabel ? `button-${ariaLabel}` : `button-${icon ?? 'default'}`}
			data-color={color}
			disabled={isDisable}
			onClick={onClick}>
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
	DropdownItem: ({
		children,
		isDivider,
	}: {
		children?: React.ReactNode;
		isDivider?: boolean;
		className?: string;
	}) => (isDivider ? <hr data-testid='dropdown-divider' /> : <div>{children}</div>),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string | null }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedOnProceed: ((id: any) => void) | null = null;
let capturedOnClose: (() => void) | null = null;
let capturedIsOpen = false;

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
		capturedIsOpen = isOpen;
		return isOpen ? (
			<div data-testid='delete-modal'>
				<span data-testid='delete-modal-item-id'>{items?.id}</span>
				<span data-testid='delete-modal-item-name'>{items?.name}</span>
				{isLoading && <span data-testid='delete-modal-loading'>loading</span>}
				<button data-testid='delete-modal-confirm' onClick={() => onProceed(items?.id)}>
					Confirm Delete
				</button>
				<button data-testid='delete-modal-close' onClick={onClose}>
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
		subTitle,
		subTitlePrefix,
	}: {
		title?: string;
		subTitle?: string;
		subTitlePrefix?: string;
		avatarImage?: any;
		redirectTo?: string;
		toolTipText?: string;
		hasTextTruncate?: boolean;
		linkTarget?: string;
		showToolTipIcon?: boolean;
		titlePrefix?: string;
	}) => (
		<div data-testid='table-cell-avatar'>
			{title && <span data-testid='cell-title'>{title}</span>}
			{subTitle && (
				<span data-testid='cell-subtitle'>
					{subTitlePrefix}
					{subTitle}
				</span>
			)}
		</div>
	),
}));

vi.mock('@common/partial/GenericsComponents', () => ({
	__esModule: true,
	CommonGroupDeleteMessageComponent: ({ message }: { message: string }) => <span>{message}</span>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteLoopAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';

const mockDeleteLoopAPI = deleteLoopAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeGroup = (overrides: Partial<any> = {}): any => ({
	chat_id: 'group-1',
	name: 'Test Group',
	description: 'A test group',
	share_url: 'https://example.com/group-1',
	no_of_videos: 5,
	no_of_members: 3,
	no_of_subscribers: 10,
	created_at: '2024-01-01T00:00:00Z',
	is_ai_generated: false,
	community: {
		community_id: 'com-1',
		name: 'Test Community',
		handle: 'test-community',
		slug: 'test-community',
		dp_s: 'http://example.com/dp_s.jpg',
	},
	leader: {
		name: 'John Doe',
		nickname: 'johndoe',
		profile_image_s: 'http://example.com/avatar.jpg',
		is_avatar: false,
	},
	brand: {
		name: 'Brand One',
		nickname: 'brandone',
		logo: 'http://example.com/logo.jpg',
		subdomain: 'brandone',
	},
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
describe('GroupsTable', () => {
	const mockSetPaginationConfig = vi.fn();
	const mockDeleteGroup = vi.fn();
	const mockOnResponse = vi.fn();

	const defaultProps = {
		data: [] as any[],
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
		deleteGroup: mockDeleteGroup,
		onResponse: mockOnResponse,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnProceed = null;
		capturedOnClose = null;
		capturedIsOpen = false;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders all column headers', () => {
			render(<GroupsTable {...defaultProps} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
			expect(screen.getByText('Community')).toBeInTheDocument();
			expect(screen.getByText('Created By')).toBeInTheDocument();
			expect(screen.getByText('Brand Destination')).toBeInTheDocument();
			expect(screen.getByText('Date Created')).toBeInTheDocument();
			expect(screen.getByText('Posts')).toBeInTheDocument();
			expect(screen.getByText('Members')).toBeInTheDocument();
			expect(screen.getByText('Subscribers')).toBeInTheDocument();
		});

		it('renders sort icons on sortable columns', () => {
			render(<GroupsTable {...defaultProps} />);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Group rows ───────────────────────────────────────────────────────────
	describe('Group rows', () => {
		it('renders a row for each group in data', () => {
			render(
				<GroupsTable
					{...defaultProps}
					data={[makeGroup(), makeGroup({ chat_id: 'group-2', name: 'Group Two' })]}
				/>,
			);
			expect(screen.getByText('Test Group')).toBeInTheDocument();
			expect(screen.getByText('Group Two')).toBeInTheDocument();
		});

		it('renders formatted date for each group', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			expect(screen.getByText('01 Jan, 2024')).toBeInTheDocument();
		});

		it('renders empty table body when no groups', () => {
			render(<GroupsTable {...defaultProps} data={[]} />);
			const rows = screen.queryAllByRole('row');
			expect(rows).toHaveLength(1);
		});

		it('renders subscriber count for each group', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup({ no_of_subscribers: 42 })]} />);
			expect(screen.getByText('42')).toBeInTheDocument();
		});
	});

	// ─── Column sorting ───────────────────────────────────────────────────────
	describe('Column sorting', () => {
		it('calls setPaginationConfig with asc when unsorted column header is clicked', () => {
			render(<GroupsTable {...defaultProps} />);
			fireEvent.click(screen.getByLabelText('loop-col'));
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'loop', sortDir: 'asc' }),
			);
		});

		it('calls setPaginationConfig with desc when already asc-sorted column is clicked', () => {
			render(
				<GroupsTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'loop', sortDir: 'asc' }}
				/>,
			);
			fireEvent.click(screen.getByLabelText('loop-col'));
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'loop', sortDir: 'desc' }),
			);
		});

		it('calls setPaginationConfig with null when already desc-sorted column is clicked', () => {
			render(
				<GroupsTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'loop', sortDir: 'desc' }}
				/>,
			);
			fireEvent.click(screen.getByLabelText('loop-col'));
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('does not call setPaginationConfig when action column is clicked', () => {
			render(<GroupsTable {...defaultProps} />);
			fireEvent.click(screen.getAllByLabelText('action-col')[0]);
			expect(mockSetPaginationConfig).not.toHaveBeenCalled();
		});
	});

	// ─── Delete group ─────────────────────────────────────────────────────────
	describe('Delete group', () => {
		it('does not show delete modal initially', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when Delete Group is clicked', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
		});

		it('passes group id and name to delete modal', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			expect(screen.getByTestId('delete-modal-item-id').textContent).toBe('group-1');
			expect(screen.getByTestId('delete-modal-item-name').textContent).toBe('Test Group');
		});

		it('calls deleteLoopAPI with group id when delete is confirmed', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});
			expect(mockDeleteLoopAPI).toHaveBeenCalledWith('group-1');
		});

		it('calls deleteGroup callback after successful deletion', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});
			expect(mockDeleteGroup).toHaveBeenCalledWith('group-1');
		});

		it('calls onResponse after successful deletion', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});
			expect(mockOnResponse).toHaveBeenCalled();
		});

		it('closes delete modal when close button is clicked', async () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			fireEvent.click(screen.getByText('Delete Group'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-close'));
			});
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('delete button is disabled when hasPermission("groups", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'delete') return false;
				return true;
			});
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			const deleteButton = screen.getByText('Delete Group').closest('button');
			expect(deleteButton).toBeDisabled();
		});
	});

	// ─── Share group ──────────────────────────────────────────────────────────
	describe('Share group', () => {
		it('copies share URL to clipboard when Share is clicked', async () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/group-1');
		});
	});

	// ─── Row navigation ───────────────────────────────────────────────────────
	describe('Row navigation', () => {
		it('calls router.push with group path when row is clicked', () => {
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			const row = screen.getAllByRole('row')[1];
			fireEvent.click(row);
			expect(mockPush).toHaveBeenCalledWith('manage/groups/group-1');
		});
	});

	// ─── Edit button permission ───────────────────────────────────────────────
	describe('Edit button permission', () => {
		it('edit button is disabled when hasPermission("groups", "edit") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'edit') return false;
				return true;
			});
			render(<GroupsTable {...defaultProps} data={[makeGroup()]} />);
			const editButton = screen.getByText('Edit Group').closest('button');
			expect(editButton).toBeDisabled();
		});
	});
});
