import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunitiesTable from '../CommunitiesTable';

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetCommunities = vi.fn();
const mockSetPinCommunities = vi.fn();
const mockDeleteCommunity = vi.fn();

let mockCommunities: any[] = [];
let mockPinCommunities: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		communities: mockCommunities,
		pinCommunities: mockPinCommunities,
		setCommunities: mockSetCommunities,
		setPinCommunities: mockSetPinCommunities,
		deleteCommunity: mockDeleteCommunity,
	})),
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	changeCommunitiesOrderAPI: vi.fn(),
}));

vi.mock('@lib/api/community', () => ({
	__esModule: true,
	deleteCommunityAPI: vi.fn(),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: vi.fn() }),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/assignCommunityPositions', () => ({
	__esModule: true,
	updateCommunityPosition: vi.fn((communities: any[]) => communities),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/dateAndTimeFormatter', () => ({
	__esModule: true,
	formatDate: vi.fn((_date: string, _format: string) => '01 Jan, 2024'),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteCommunity: {
			title: 'Delete Community',
			description: 'Are you sure you want to delete this community?',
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
				communities: { path: 'manage/communities' },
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
		tag,
		to,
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
		isLink?: boolean;
		isLight?: boolean;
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

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({
		children,
		title,
	}: {
		children: React.ReactNode;
		title: string;
		placement?: string;
		className?: string;
	}) => <div data-tooltip={title}>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string; className?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string | null }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children, direction }: { children: React.ReactNode; direction?: string }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children, hasIcon }: { children: React.ReactNode; hasIcon?: boolean }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({ children }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
	DropdownItem: ({
		children,
		isDivider,
		className,
	}: {
		children?: React.ReactNode;
		isDivider?: boolean;
		className?: string;
	}) => (isDivider ? <hr data-testid='dropdown-divider' /> : <div>{children}</div>),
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
		toolTipText,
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
	}) => (
		<div data-testid='table-cell-avatar' data-tooltip={toolTipText}>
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { changeCommunitiesOrderAPI } from '@lib/api/onbordingstep';
import { deleteCommunityAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';

const mockChangeCommunitiesOrderAPI = changeCommunitiesOrderAPI as ReturnType<typeof vi.fn>;
const mockDeleteCommunityAPI = deleteCommunityAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeCommunity = (overrides: Partial<any> = {}): any => ({
	id: 'com-1',
	community_id: 'com-1',
	name: 'Test Community',
	handle: 'test-community',
	position: null,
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
	created_at: '2024-01-01T00:00:00Z',
	no_of_members: 10,
	no_of_moderator: 2,
	no_of_loops: 3,
	no_of_videos: 50,
	share_url: 'https://example.com/community-1',
	dp_s: 'http://example.com/dp_s.jpg',
	...overrides,
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
	startDate: undefined,
	endDate: undefined,
	filters: { brands: [], communities: [], groups: [], owners: [] },
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunitiesTable', () => {
	const mockSetPaginationConfig = vi.fn();
	const mockOnResponse = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnProceed = null;
		capturedOnClose = null;
		capturedIsOpen = false;
		mockHasPermission.mockReturnValue(true);
		mockCommunities = [];
		mockPinCommunities = [];
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders all column headers', () => {
			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			expect(screen.getByText('Community')).toBeInTheDocument();
			expect(screen.getByText('Owner')).toBeInTheDocument();
			expect(screen.getByText('Brand Destination')).toBeInTheDocument();
			expect(screen.getByText('Date Created')).toBeInTheDocument();
			expect(screen.getByText('Members')).toBeInTheDocument();
			expect(screen.getByText('Admins')).toBeInTheDocument();
			expect(screen.getByText('Groups')).toBeInTheDocument();
			expect(screen.getByText('Posts')).toBeInTheDocument();
		});

		it('renders sort icons on sortable columns', () => {
			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Community rows ───────────────────────────────────────────────────────
	describe('Community rows', () => {
		it('renders a row for each community in store', () => {
			mockCommunities = [
				makeCommunity(),
				makeCommunity({ community_id: 'com-2', name: 'Community 2' }),
			];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			expect(screen.getByLabelText('Test Community')).toBeInTheDocument();
			expect(screen.getByLabelText('Community 2')).toBeInTheDocument();
		});

		it('renders formatted date for each community', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			expect(screen.getByText('01 Jan, 2024')).toBeInTheDocument();
		});

		it('renders empty table body when no communities in store', () => {
			mockCommunities = [];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			const rows = screen.queryAllByRole('row');
			// Only the header row present
			expect(rows).toHaveLength(1);
		});
	});

	// ─── Pin / Unpin ──────────────────────────────────────────────────────────
	describe('Pin / Unpin community', () => {
		it('calls changeCommunitiesOrderAPI when pin button clicked on unpinned community', async () => {
			mockCommunities = [makeCommunity({ position: null })];
			mockChangeCommunitiesOrderAPI.mockResolvedValue({ code: 200 });

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByLabelText('Pin Community'));
			});

			expect(mockChangeCommunitiesOrderAPI).toHaveBeenCalled();
		});

		it('calls changeCommunitiesOrderAPI when unpin button clicked on pinned community', async () => {
			mockCommunities = [makeCommunity({ position: 1 })];
			mockChangeCommunitiesOrderAPI.mockResolvedValue({ code: 200 });

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByLabelText('Unpin Community'));
			});

			expect(mockChangeCommunitiesOrderAPI).toHaveBeenCalled();
		});

		it('pin button is disabled when hasPermission("communities", "edit") returns false', () => {
			mockHasPermission.mockReturnValue(false);
			mockCommunities = [makeCommunity({ position: null })];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			expect(screen.getByLabelText('Pin Community')).toBeDisabled();
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Column sorting', () => {
		it('calls setPaginationConfig with asc direction when unsorted column header is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByLabelText('community-col'));

			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'community', sortDir: 'asc' }),
			);
		});

		it('calls setPaginationConfig with desc direction when already sorted asc column is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={{
						...mockPaginationConfig,
						sortBy: 'community',
						sortDir: 'asc',
					}}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByLabelText('community-col'));

			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'community', sortDir: 'desc' }),
			);
		});

		it('calls setPaginationConfig with null sort when already sorted desc column is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={{
						...mockPaginationConfig,
						sortBy: 'community',
						sortDir: 'desc',
					}}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByLabelText('community-col'));

			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('does not call setPaginationConfig when action column (non-sortable) is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByLabelText('action-col'));

			expect(mockSetPaginationConfig).not.toHaveBeenCalled();
		});
	});

	// ─── Delete community ─────────────────────────────────────────────────────
	describe('Delete community', () => {
		it('does not show delete modal initially', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when Delete Community is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));

			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
		});

		it('passes community id and name to delete modal', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));

			expect(screen.getByTestId('delete-modal-item-id').textContent).toBe('com-1');
			expect(screen.getByTestId('delete-modal-item-name').textContent).toBe('Test Community');
		});

		it('calls deleteCommunityAPI with community id when delete is confirmed', async () => {
			mockCommunities = [makeCommunity()];
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});

			expect(mockDeleteCommunityAPI).toHaveBeenCalledWith('com-1');
		});

		it('calls deleteCommunity store action after successful deletion', async () => {
			mockCommunities = [makeCommunity()];
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});

			expect(mockDeleteCommunity).toHaveBeenCalledWith('com-1');
		});

		it('calls onResponse after successful deletion', async () => {
			mockCommunities = [makeCommunity()];
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-confirm'));
			});

			expect(mockOnResponse).toHaveBeenCalled();
		});

		it('closes delete modal when close button is clicked', async () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			fireEvent.click(screen.getByText('Delete Community'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-modal-close'));
			});

			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('delete button is disabled when hasPermission("communities", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'communities' && action === 'delete') return false;
				return true;
			});
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			const deleteButton = screen.getByText('Delete Community').closest('button');
			expect(deleteButton).toBeDisabled();
		});
	});

	// ─── Share community ──────────────────────────────────────────────────────
	describe('Share community', () => {
		it('copies share URL to clipboard when Share is clicked', async () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});

			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/community-1');
		});
	});

	// ─── Row navigation ───────────────────────────────────────────────────────
	describe('Row navigation', () => {
		it('calls router.push with community path when row is clicked', () => {
			mockCommunities = [makeCommunity()];

			render(
				<CommunitiesTable
					paginationConfig={mockPaginationConfig}
					setPaginationConfig={mockSetPaginationConfig}
					onResponse={mockOnResponse}
				/>,
			);

			const row = screen.getByLabelText('Test Community').closest('tr')!;
			fireEvent.click(row);

			expect(mockPush).toHaveBeenCalledWith('manage/communities/com-1');
		});
	});
});
