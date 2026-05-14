import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupPostsTable from '../GroupPostsTable';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	pinUnpinVideoAPI: vi.fn(),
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

vi.mock('@common/function/dateAndTimeFormatter', () => ({
	__esModule: true,
	formatDate: vi.fn(() => '01 Jan, 2024'),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: vi.fn((_type: string, nickname: string) => `https://example.com/${nickname}`),
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.jpg'),
	onImageError: vi.fn(),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		pinPostLimit: {
			title: 'Pin Limit Reached',
			description: 'You can pin at most 2 posts.',
			confirmLabel: 'Replace',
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
				posts: { path: 'manage/posts' },
				groups: { path: 'manage/groups' },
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
		className,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		icon?: string;
		isDisable?: boolean;
		className?: string;
		color?: string;
		isLight?: boolean;
		isLink?: boolean;
		rounded?: number;
		tag?: string;
		to?: string;
		style?: any;
	}) => (
		<button
			data-testid={`button-${icon ?? 'default'}`}
			disabled={isDisable}
			className={className}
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
	DropdownItem: ({ children, isDivider }: { children?: React.ReactNode; isDivider?: boolean }) =>
		isDivider ? <hr /> : <div>{children}</div>,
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
	default: ({ icon }: { icon: string; className?: string; size?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

// ─── PostDeleteModal mock ─────────────────────────────────────────────────────
let capturedPostDeleteOnSuccess: (() => void) | null = null;
let capturedPostDeleteIsOpen = false;

vi.mock('../PostDeleteModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
		onSuccess,
		groupId,
		postId,
		postName,
	}: {
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		onSuccess: () => void;
		groupId: string;
		postId: string;
		postName: string;
	}) => {
		capturedPostDeleteOnSuccess = onSuccess;
		capturedPostDeleteIsOpen = isOpen;
		return isOpen ? (
			<div data-testid='post-delete-modal'>
				<span data-testid='delete-post-id'>{postId}</span>
				<button data-testid='delete-confirm' onClick={onSuccess}>
					Delete
				</button>
				<button data-testid='delete-cancel' onClick={() => setIsOpen(false)}>
					Cancel
				</button>
			</div>
		) : null;
	},
}));

// ─── GenericModal mock (pin limit) ────────────────────────────────────────────
let capturedPinLimitProceed: (() => void) | null = null;
let capturedPinLimitClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onProceed,
		onClose,
	}: {
		isOpen: boolean;
		config: any;
		isLoading?: boolean;
		onClose: () => void;
		onProceed: () => void;
	}) => {
		capturedPinLimitProceed = onProceed;
		capturedPinLimitClose = onClose;
		return isOpen ? (
			<div data-testid='pin-limit-modal'>
				<button data-testid='pin-limit-confirm' onClick={onProceed}>
					Replace
				</button>
				<button data-testid='pin-limit-close' onClick={onClose}>
					Cancel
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

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({
		children,
		href,
	}: {
		children: React.ReactNode;
		href: string;
		rel?: string;
		target?: string;
		className?: string;
		onClick?: (e: any) => void;
	}) => <a href={href}>{children}</a>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { pinUnpinVideoAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';

const mockPinUnpinVideoAPI = pinUnpinVideoAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockTrack = vi.fn();

const makePost = (overrides: Partial<any> = {}): any => ({
	post_id: 'post-1',
	slug: 'test-post',
	description_text: 'Test post description',
	is_pinned: false,
	no_of_views: 100,
	no_of_comments: 10,
	no_of_sparks: 5,
	no_of_reposts: 2,
	no_of_shares: 8,
	thumbnail_url_s: 'http://example.com/thumb.jpg',
	share_url: 'https://example.com/post-1',
	created_at: '2024-01-01T00:00:00Z',
	meta_data: { duration: '30' },
	owner: {
		member_id: 'owner-1',
		name: 'Post Owner',
		nickname: 'postowner',
		is_avatar: false,
		profile_image: 'http://example.com/owner.jpg',
		is_brand_system_user: false,
		share_url: 'https://example.com/postowner',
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
describe('GroupPostsTable', () => {
	const mockSetPosts = vi.fn();
	const mockSetPinnedPosts = vi.fn();
	const mockSetPaginationConfig = vi.fn();
	const mockDecreasePostsCount = vi.fn();

	const defaultProps = {
		data: [] as any[],
		setPosts: mockSetPosts,
		groupId: 'group-1',
		pinnedPosts: [] as any[],
		setPinnedPosts: mockSetPinnedPosts,
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
		decreasePostsCount: mockDecreasePostsCount,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedPostDeleteOnSuccess = null;
		capturedPostDeleteIsOpen = false;
		capturedPinLimitProceed = null;
		capturedPinLimitClose = null;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders Posts column header', () => {
			render(<GroupPostsTable {...defaultProps} />);
			expect(screen.getByText('Posts')).toBeInTheDocument();
		});

		it('renders Posted By column header', () => {
			render(<GroupPostsTable {...defaultProps} />);
			expect(screen.getByText('Posted By')).toBeInTheDocument();
		});

		it('renders sort icons on sortable columns', () => {
			render(<GroupPostsTable {...defaultProps} />);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Post rows ────────────────────────────────────────────────────────────
	describe('Post rows', () => {
		it('renders a row for each post', () => {
			render(
				<GroupPostsTable
					{...defaultProps}
					data={[
						makePost(),
						makePost({ post_id: 'post-2', description_text: 'Second post' }),
					]}
				/>,
			);
			expect(screen.getByText('Test post description')).toBeInTheDocument();
			expect(screen.getByText('Second post')).toBeInTheDocument();
		});

		it('renders empty table when no posts', () => {
			render(<GroupPostsTable {...defaultProps} data={[]} />);
			const rows = screen.queryAllByRole('row');
			expect(rows).toHaveLength(1);
		});

		it('renders row numbers starting from 1', () => {
			render(
				<GroupPostsTable
					{...defaultProps}
					data={[makePost(), makePost({ post_id: 'post-2' })]}
				/>,
			);
			expect(screen.getAllByText('1').length).toBeGreaterThan(0);
			expect(screen.getAllByText('2').length).toBeGreaterThan(0);
		});
	});

	// ─── Delete post ──────────────────────────────────────────────────────────
	describe('Delete post', () => {
		it('does not show delete modal initially', () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens post delete modal when Delete Post is clicked', () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('passes correct postId to PostDeleteModal', () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('delete-post-id').textContent).toBe('post-1');
		});

		it('delete button is disabled when hasPermission("posts", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'delete') return false;
				return true;
			});
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			const deleteButton = screen.getByText('Delete Post').closest('button');
			expect(deleteButton).toBeDisabled();
		});

		it('calls setPosts and decreasePostsCount on successful post deletion', () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			act(() => {
				if (capturedPostDeleteOnSuccess) capturedPostDeleteOnSuccess();
			});
			expect(mockSetPosts).toHaveBeenCalled();
			expect(mockDecreasePostsCount).toHaveBeenCalled();
		});
	});

	// ─── Pin / Unpin post ─────────────────────────────────────────────────────
	describe('Pin / Unpin post', () => {
		it('calls pinUnpinVideoAPI to pin an unpinned post', async () => {
			mockPinUnpinVideoAPI.mockResolvedValue({ code: 200 });
			render(<GroupPostsTable {...defaultProps} data={[makePost({ is_pinned: false })]} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1'));
			});
			expect(mockPinUnpinVideoAPI).toHaveBeenCalledWith(
				expect.objectContaining({ chat_id: 'group-1', pin: true }),
			);
		});

		it('calls pinUnpinVideoAPI to unpin a pinned post', async () => {
			mockPinUnpinVideoAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupPostsTable
					{...defaultProps}
					data={[makePost({ is_pinned: true })]}
					pinnedPosts={[makePost({ is_pinned: true })]}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			});
			expect(mockPinUnpinVideoAPI).toHaveBeenCalledWith(
				expect.objectContaining({ chat_id: 'group-1', pin: false }),
			);
		});

		it('opens pin limit modal when 2 posts are already pinned and user tries to pin another', () => {
			const pinnedPosts = [
				makePost({ post_id: 'pinned-1', is_pinned: true }),
				makePost({ post_id: 'pinned-2', is_pinned: true }),
			];
			render(
				<GroupPostsTable
					{...defaultProps}
					data={[makePost({ post_id: 'new-post', is_pinned: false })]}
					pinnedPosts={pinnedPosts}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1'));
			expect(screen.getByTestId('pin-limit-modal')).toBeInTheDocument();
		});

		it('pin button is disabled when hasPermission("posts", "edit") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'edit') return false;
				return true;
			});
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			const pinButton = screen.getByTestId('button-PushPin1');
			expect(pinButton).toBeDisabled();
		});

		it('tracks PostPinned when pinning a post', async () => {
			mockPinUnpinVideoAPI.mockResolvedValue({ code: 200 });
			render(<GroupPostsTable {...defaultProps} data={[makePost({ is_pinned: false })]} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1'));
			});
			expect(mockTrack).toHaveBeenCalledWith('PostPinned', {
				post_name: 'test-post',
				post_id: 'post-1',
			});
		});

		it('tracks PostUnpinned when unpinning a post', async () => {
			mockPinUnpinVideoAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupPostsTable
					{...defaultProps}
					data={[makePost({ is_pinned: true })]}
					pinnedPosts={[makePost({ is_pinned: true })]}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			});
			expect(mockTrack).toHaveBeenCalledWith('PostUnpinned', {
				post_name: 'test-post',
				post_id: 'post-1',
			});
		});
	});

	// ─── Share post ───────────────────────────────────────────────────────────
	describe('Share post', () => {
		it('copies post share URL when Share is clicked', async () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/post-1');
		});

		it('tracks PostShared event when Share is clicked', async () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockTrack).toHaveBeenCalledWith('PostShared', {
				post_name: 'test-post',
				post_id: 'post-1',
			});
		});
	});

	// ─── Copy Video ID ────────────────────────────────────────────────────────
	describe('Copy Video ID', () => {
		it('copies post id to clipboard when Copy Video ID is clicked', async () => {
			render(<GroupPostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Copy Video ID'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('post-1');
		});
	});
});
