import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import PostsTable from '../PostsTable';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/post', () => ({
	__esModule: true,
	getPostsStatsAPI: vi.fn(),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
let mockSelectedPostIds: string[] = [];
const mockToggleSelectedPostId = vi.fn();
const mockSetSelectedPostIds = vi.fn();
const mockDeletePost = vi.fn();

vi.mock('@providers/stores/Manage/posts', () => ({
	__esModule: true,
	useManagePostsStore: vi.fn(() => ({
		selectedPostIds: mockSelectedPostIds,
		toggleSelectedPostId: mockToggleSelectedPostId,
		setSelectedPostIds: mockSetSelectedPostIds,
		deletePost: mockDeletePost,
	})),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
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

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.jpg'),
	onImageError: vi.fn(),
}));

vi.mock('@common/function/numberFormatter', () => ({
	__esModule: true,
	formatNumberCompact: vi.fn((n: number) => (n != null ? String(n) : '0')),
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

// ─── PostDeleteModal mock ─────────────────────────────────────────────────────
let capturedDeleteOnSuccess: (() => void) | null = null;

vi.mock('@common/partial/Manage/Groups/PostDeleteModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
		onSuccess,
		postId,
	}: {
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		onSuccess: () => void;
		groupId: string;
		postId: string;
	}) => {
		capturedDeleteOnSuccess = onSuccess;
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

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		tag,
		to,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		isLink?: boolean;
		isOutline?: boolean;
		rounded?: number;
		tag?: string;
		to?: string;
		style?: any;
		className?: string;
	}) => {
		const label =
			typeof children === 'string' && children.trim()
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button data-testid={`button-${label}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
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
		title?: string;
		placement?: string;
		className?: string;
		startDelay?: number;
	}) => <div data-tooltip={title}>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className }: { icon: string; className?: string; size?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: React.forwardRef(
		(
			{
				checked,
				onChange,
				onClick,
				className,
			}: {
				checked?: boolean;
				onChange?: (e?: any) => void;
				onClick?: (e?: any) => void;
				className?: string;
			},
			ref: React.Ref<HTMLInputElement>,
		) => (
			<input
				type='checkbox'
				ref={ref}
				data-testid='checkbox'
				checked={checked ?? false}
				onChange={onChange ?? (() => {})}
				onClick={onClick}
				className={className}
			/>
		),
	),
}));

vi.mock('@common/partial/AdCreative/Skeleton', () => ({
	__esModule: true,
	default: ({ type, styles }: { type: string; styles?: any }) => <div data-testid='skeleton' />,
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
		subTitlePrefix?: string;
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
import { getPostsStatsAPI } from '@lib/api/post';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockGetPostsStatsAPI = getPostsStatsAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const makePost = (overrides: Partial<any> = {}): any => ({
	post_id: 'post-1',
	slug: 'test-post',
	description_text: 'Test post description',
	category: 'Tech',
	topic: 'AI',
	thumbnail_url_s: 'http://example.com/thumb_s.jpg',
	share_url: 'https://example.com/post-1',
	created_at: '2024-01-01T00:00:00Z',
	monetization: 'organic',
	no_of_views: 100,
	no_of_comments: 10,
	no_of_sparks: 5,
	no_of_shares: 8,
	no_of_reposts: 2,
	meta_data: { duration: '30' },
	owner: {
		member_id: 'owner-1',
		name: 'Post Owner',
		nickname: 'postowner',
		is_avatar: false,
		profile_image: 'http://example.com/owner.jpg',
		profile_image_s: 'http://example.com/owner_s.jpg',
		is_brand_system_user: false,
		brand: { brand_id: 1, brand_slug: 'test' },
	},
	community: {
		community_id: 'com-1',
		name: 'Test Community',
		handle: 'test-community',
		dp: 'http://example.com/dp.jpg',
		dp_s: 'http://example.com/dp_s.jpg',
		slug: 'test-community',
		type: 1,
	},
	loop: {
		chat_id: 'loop-1',
		name: 'Test Loop',
		description: 'Loop description',
		slug: 'test-loop',
		actions: [],
		access_setting: [],
	},
	brand: {
		brand_seq_id: 1,
		logo: 'http://example.com/logo.jpg',
		master_user_uuid: 'uuid-1',
		name: 'Test Brand',
		nickname: 'testbrand',
		_id: 'brand-1',
		subdomain: 'test',
	},
	...overrides,
});

const mockStatsResponse = (postId: string) => ({
	data: {
		[postId]: {
			no_of_views: 200,
			no_of_comments: 20,
			no_of_sparks: 15,
			no_of_shares: 12,
		},
	},
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('PostsTable', () => {
	const mockSetPaginationConfig = vi.fn();

	const defaultProps = {
		data: [] as any[],
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		mockSelectedPostIds = [];
		capturedDeleteOnSuccess = null;
		mockHasPermission.mockReturnValue(true);
		mockGetPostsStatsAPI.mockResolvedValue(mockStatsResponse('post-1'));
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders "Posts" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Posts')).toBeInTheDocument();
		});

		it('renders "Groups" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
		});

		it('renders "Communities" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Communities')).toBeInTheDocument();
		});

		it('renders "Posted By" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Posted By')).toBeInTheDocument();
		});

		it('renders "Brand Destination" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Brand Destination')).toBeInTheDocument();
		});

		it('renders "Monetization" column header', () => {
			render(<PostsTable {...defaultProps} />);
			expect(screen.getByText('Monetization')).toBeInTheDocument();
		});

		it('renders sort icons on sortable columns', () => {
			render(<PostsTable {...defaultProps} />);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Row rendering ────────────────────────────────────────────────────────
	describe('Row rendering', () => {
		it('renders empty table body when data is empty', () => {
			render(<PostsTable {...defaultProps} data={[]} />);
			const rows = screen.getAllByRole('row');
			expect(rows).toHaveLength(1); // only header row
		});

		it('renders a row for each post', () => {
			render(
				<PostsTable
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

		it('renders post description text as a link', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			expect(screen.getByText('Test post description')).toBeInTheDocument();
		});

		it('renders "--" when post has no description', () => {
			render(<PostsTable {...defaultProps} data={[makePost({ description_text: null })]} />);
			expect(screen.getByText('--')).toBeInTheDocument();
		});

		it('renders group name cell for each post', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			expect(screen.getByText('Test Loop')).toBeInTheDocument();
		});

		it('renders community name cell for each post', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const cellTitles = screen.getAllByTestId('cell-title');
			const communityCell = cellTitles.find((el) =>
				el.textContent?.includes('Test Community'),
			);
			expect(communityCell).toBeInTheDocument();
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Sorting', () => {
		it('calls setPaginationConfig with asc when a sortable column is clicked first time', () => {
			render(<PostsTable {...defaultProps} />);
			const postsHeader = screen.getByText('Posts').closest('th');
			fireEvent.click(postsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'post', sortDir: 'asc' }),
			);
		});

		it('calls setPaginationConfig with desc when same column is clicked while already asc', () => {
			render(
				<PostsTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'post', sortDir: 'asc' }}
				/>,
			);
			const postsHeader = screen.getByText('Posts').closest('th');
			fireEvent.click(postsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'post', sortDir: 'desc' }),
			);
		});

		it('resets sort when same column is clicked while already desc', () => {
			render(
				<PostsTable
					{...defaultProps}
					paginationConfig={{ ...mockPaginationConfig, sortBy: 'post', sortDir: 'desc' }}
				/>,
			);
			const postsHeader = screen.getByText('Posts').closest('th');
			fireEvent.click(postsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('does not call setPaginationConfig when clicking non-sortable column', () => {
			render(<PostsTable {...defaultProps} />);
			const monetizationHeader = screen.getByText('Monetization').closest('th');
			fireEvent.click(monetizationHeader!);
			expect(mockSetPaginationConfig).not.toHaveBeenCalled();
		});
	});

	// ─── Selection ────────────────────────────────────────────────────────────
	describe('Selection', () => {
		it('calls setSelectedPostIds with empty array when all are selected and header checkbox is clicked', () => {
			mockSelectedPostIds = ['post-1'];
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const headerCheckbox = screen.getAllByTestId('checkbox')[0];
			fireEvent.click(headerCheckbox);
			expect(mockSetSelectedPostIds).toHaveBeenCalledWith([]);
		});

		it('calls setSelectedPostIds with visible IDs when header checkbox is clicked with none selected', () => {
			mockSelectedPostIds = [];
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const headerCheckbox = screen.getAllByTestId('checkbox')[0];
			fireEvent.click(headerCheckbox);
			expect(mockSetSelectedPostIds).toHaveBeenCalledWith(['post-1']);
		});

		it('calls toggleSelectedPostId when individual row checkbox is clicked', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const checkboxes = screen.getAllByTestId('checkbox');
			fireEvent.click(checkboxes[1]);
			expect(mockToggleSelectedPostId).toHaveBeenCalledWith('post-1');
		});

		it('row checkbox is checked when post ID is in selectedPostIds', () => {
			mockSelectedPostIds = ['post-1'];
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const checkboxes = screen.getAllByTestId('checkbox');
			expect(checkboxes[1]).toBeChecked();
		});
	});

	// ─── Row click navigation ─────────────────────────────────────────────────
	describe('Row click navigation', () => {
		it('navigates to post detail page on row click', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const rows = screen.getAllByRole('row');
			fireEvent.click(rows[1]);
			expect(mockPush).toHaveBeenCalled();
		});

		it('opens post in new tab on Ctrl+click', () => {
			const mockOpen = vi.fn();
			vi.spyOn(window, 'open').mockImplementation(mockOpen);
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const rows = screen.getAllByRole('row');
			fireEvent.click(rows[1], { ctrlKey: true });
			expect(mockOpen).toHaveBeenCalled();
		});
	});

	// ─── Action menu ──────────────────────────────────────────────────────────
	describe('Action menu', () => {
		it('copies share URL when Share is clicked', async () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/post-1');
		});

		it('shows notification when Share is clicked', async () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockShowNotification).toHaveBeenCalledWith('Link copied!', '');
		});

		it('copies post ID when "Copy Video ID" is clicked', async () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Copy Video ID'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('post-1');
		});

		it('edit button is disabled when hasPermission("posts", "edit") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'edit') return false;
				return true;
			});
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const editButton = screen.getByText('Edit Post').closest('button');
			expect(editButton).toBeDisabled();
		});

		it('delete button is disabled when hasPermission("posts", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'delete') return false;
				return true;
			});
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			const deleteButton = screen.getByText('Delete Post').closest('button');
			expect(deleteButton).toBeDisabled();
		});
	});

	// ─── Delete post ──────────────────────────────────────────────────────────
	describe('Delete post', () => {
		it('does not show delete modal initially', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when "Delete Post" is clicked', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('passes correct postId to delete modal', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('delete-post-id').textContent).toBe('post-1');
		});

		it('calls deletePost and showNotification on successful deletion', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(mockDeletePost).toHaveBeenCalledWith('post-1');
			expect(mockShowNotification).toHaveBeenCalledWith(
				'Success!',
				'Video(s) deleted successfully.',
			);
		});

		it('closes delete modal after successful deletion', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('closes delete modal when cancel is clicked', () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByText('Delete Post'));
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Stats fetching ───────────────────────────────────────────────────────
	describe('Stats fetching', () => {
		it('shows skeletons while stats are being fetched', () => {
			mockGetPostsStatsAPI.mockImplementation(() => new Promise(() => {}));
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0);
		});

		it('calls getPostsStatsAPI with post IDs on mount', async () => {
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await waitFor(() => {
				expect(mockGetPostsStatsAPI).toHaveBeenCalledWith({
					post_ids: ['post-1'],
				});
			});
		});

		it('shows stats after API resolves', async () => {
			mockGetPostsStatsAPI.mockResolvedValue({
				data: {
					'post-1': {
						no_of_views: 999,
						no_of_comments: 20,
						no_of_sparks: 15,
						no_of_shares: 12,
					},
				},
			});
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await waitFor(() => {
				expect(screen.queryAllByTestId('skeleton')).toHaveLength(0);
			});
		});

		it('hides skeletons when stats API throws an error', async () => {
			mockGetPostsStatsAPI.mockRejectedValue(new Error('Network error'));
			render(<PostsTable {...defaultProps} data={[makePost()]} />);
			await waitFor(() => {
				expect(screen.queryAllByTestId('skeleton')).toHaveLength(0);
			});
		});

		it('does not call getPostsStatsAPI when data is empty', async () => {
			render(<PostsTable {...defaultProps} data={[]} />);
			await waitFor(() => {
				expect(mockGetPostsStatsAPI).not.toHaveBeenCalled();
			});
		});
	});

	// ─── Monetization cell ────────────────────────────────────────────────────
	describe('Monetization cell', () => {
		it('renders "Organic" label for organic monetization', () => {
			render(<PostsTable {...defaultProps} data={[makePost({ monetization: 'organic' })]} />);
			expect(screen.getByText('Organic')).toBeInTheDocument();
		});

		it('renders "Sponsored" label for sponsored monetization', () => {
			render(
				<PostsTable {...defaultProps} data={[makePost({ monetization: 'sponsored' })]} />,
			);
			expect(screen.getByText('Sponsored')).toBeInTheDocument();
		});

		it('renders "House Ad" label for house_ad monetization', () => {
			render(
				<PostsTable {...defaultProps} data={[makePost({ monetization: 'house_ad' })]} />,
			);
			expect(screen.getByText('House Ad')).toBeInTheDocument();
		});
	});
});
