import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import PostInfo from '../PostInfo';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/post', () => ({
	__esModule: true,
	getPostStateByIdAPI: vi.fn(),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockDeletePost = vi.fn();
let mockPost: any = null;

vi.mock('@providers/stores/Manage/posts', () => ({
	__esModule: true,
	useManagePostsStore: vi.fn(() => ({
		post: mockPost,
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

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/dateAndTimeFormatter', () => ({
	__esModule: true,
	formatDate: vi.fn(() => '01 Jan, 2024'),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockReplace = vi.fn();
const mockGeneratePath = vi.fn((path: string) => `/${path}`);

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		replace: mockReplace,
		push: vi.fn(),
		generatePath: mockGeneratePath,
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
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		isOutline?: boolean;
		rounded?: number;
		tag?: string;
		to?: string;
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

vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children, className, shadow }: any) => (
		<div data-testid='card' className={className}>
			{children}
		</div>
	),
	CardLabel: ({ children, title }: any) => (
		<div data-testid='card-label' title={title}>
			{children}
		</div>
	),
	CardTitle: ({ children, className, tag }: any) => (
		<div data-testid='card-title' className={className}>
			{children}
		</div>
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
	DropdownItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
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
	default: ({
		icon,
		onClick,
	}: {
		icon: string;
		className?: string;
		color?: string;
		onClick?: (e: any) => void;
	}) => (
		<span data-testid={`icon-${icon}`} onClick={onClick}>
			{icon}
		</span>
	),
}));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src, size }: { src: string; size?: number }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

vi.mock('@common/partial/AdCreative/Skeleton', () => ({
	__esModule: true,
	default: ({ type, styles }: { type: string; styles?: any }) => <div data-testid='skeleton' />,
}));

vi.mock('@common/partial/CommunityGroupInfoCard', () => ({
	__esModule: true,
	CommunityGroupInfoCard: ({ community, group }: { community: any; group: any }) => (
		<div data-testid='community-group-info-card'>
			<span>{community.name}</span>
			<span>{group.name}</span>
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getPostStateByIdAPI } from '@lib/api/post';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockGetPostStateByIdAPI = getPostStateByIdAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const makePost = (overrides: Partial<any> = {}): any => ({
	post_id: 'post-1',
	share_url: 'https://example.com/post-1',
	created_at: '2024-01-01T00:00:00Z',
	description_text: 'Test post description',
	no_of_views: 50,
	no_of_sparks: 10,
	no_of_comments: 5,
	no_of_shares: 3,
	no_of_reposts: 2,
	no_of_linkouts: 0,
	owner: {
		member_id: 'owner-1',
		name: 'Test Owner',
		nickname: 'testowner',
		is_avatar: false,
		profile_image: 'http://example.com/avatar.jpg',
		profile_image_s: 'http://example.com/avatar_s.jpg',
		is_brand_system_user: false,
		brand: { brand_id: 1, brand_slug: 'test-brand' },
	},
	community: {
		community_id: 'com-1',
		name: 'Test Community',
		handle: 'test-community',
		dp: 'http://example.com/dp.jpg',
		dp_s: '',
		type: 1,
		slug: 'test-community',
	},
	loop: {
		chat_id: 'loop-1',
		name: 'Test Loop',
		description: 'Loop description',
		access_setting: [],
		slug: 'test-loop',
		actions: [],
	},
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('PostInfo', () => {
	const defaultProps = {
		postId: 'post-1',
		viewType: 'list',
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedDeleteOnSuccess = null;
		mockPost = makePost();
		mockHasPermission.mockReturnValue(true);
		mockGetPostStateByIdAPI.mockResolvedValue({
			data: {
				no_of_views: 100,
				no_of_sparks: 20,
				no_of_comments: 15,
				no_of_shares: 8,
				no_of_linkouts: 3,
			},
		});
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders without crashing', () => {
			const { container } = render(<PostInfo {...defaultProps} />);
			expect(container).toBeTruthy();
		});

		it('renders "About" heading', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('About')).toBeInTheDocument();
		});

		it('renders "Video ID:" label', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText(/Video ID:/)).toBeInTheDocument();
		});

		it('renders the post ID', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText(/post-1/)).toBeInTheDocument();
		});

		it('renders "Posted by" label', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('Posted by')).toBeInTheDocument();
		});

		it('renders owner username with @ prefix', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText(/@testowner/)).toBeInTheDocument();
		});

		it('renders owner full name', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('Test Owner')).toBeInTheDocument();
		});

		it('renders "Posted in" label', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('Posted in')).toBeInTheDocument();
		});

		it('renders community name via CommunityGroupInfoCard', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByTestId('community-group-info-card')).toBeInTheDocument();
			expect(screen.getByText('Test Community')).toBeInTheDocument();
		});

		it('renders Analytics section', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('Analytics')).toBeInTheDocument();
		});

		it('renders owner avatar', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByTestId('avatar')).toBeInTheDocument();
		});
	});

	// ─── Analytics matrix ─────────────────────────────────────────────────────
	describe('Analytics matrix', () => {
		it('renders analytics labels on mount (loading state)', async () => {
			mockGetPostStateByIdAPI.mockImplementation(() => new Promise(() => {}));
			render(<PostInfo {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByText('Views')).toBeInTheDocument();
				expect(screen.getByText('Sparks')).toBeInTheDocument();
				expect(screen.getByText('Comments')).toBeInTheDocument();
				expect(screen.getByText('Share')).toBeInTheDocument();
				expect(screen.getByText('Repost')).toBeInTheDocument();
				expect(screen.getByText('Clickthroughs')).toBeInTheDocument();
			});
		});

		it('shows skeletons while stats are loading', async () => {
			mockGetPostStateByIdAPI.mockImplementation(() => new Promise(() => {}));
			render(<PostInfo {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0);
			});
		});

		it('shows actual stats after API resolves', async () => {
			render(<PostInfo {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByText('100')).toBeInTheDocument();
			});
		});

		it('falls back to store values when API throws', async () => {
			mockGetPostStateByIdAPI.mockRejectedValue(new Error('Network error'));
			render(<PostInfo {...defaultProps} />);
			await waitFor(() => {
				expect(screen.queryAllByTestId('skeleton')).toHaveLength(0);
			});
		});
	});

	// ─── Share button ─────────────────────────────────────────────────────────
	describe('Share button', () => {
		it('copies share URL to clipboard when Share button is clicked', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Share'));
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/post-1');
		});

		it('shows notification after copying share URL', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Share'));
			expect(mockShowNotification).toHaveBeenCalledWith('Link Copied!', '');
		});
	});

	// ─── Copy Video ID ────────────────────────────────────────────────────────
	describe('Copy Video ID', () => {
		it('copies post ID to clipboard when copy icon is clicked', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('icon-ContentCopy'));
			expect(mockClipboardCopy).toHaveBeenCalledWith('post-1');
		});
	});

	// ─── Delete post ──────────────────────────────────────────────────────────
	describe('Delete post', () => {
		it('does not show delete modal initially', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when "Delete Post" is clicked', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Post'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('closes delete modal when cancel is clicked', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Post'));
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('calls deletePost on successful deletion', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Post'));
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(mockDeletePost).toHaveBeenCalledWith('post-1');
		});

		it('shows success notification after deletion', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Post'));
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(mockShowNotification).toHaveBeenCalledWith(
				'Success!',
				'Post deleted successfully.',
			);
		});

		it('navigates to posts list after deletion', () => {
			render(<PostInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Post'));
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(mockReplace).toHaveBeenCalledWith('manage/posts');
		});

		it('delete button is disabled when hasPermission("posts", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'delete') return false;
				return true;
			});
			render(<PostInfo {...defaultProps} />);
			const deleteButton = screen.getByTestId('button-Delete Post');
			expect(deleteButton).toBeDisabled();
		});
	});

	// ─── Brand system user badge ──────────────────────────────────────────────
	describe('Brand system user', () => {
		it('shows "Brand" badge when owner is a brand system user', () => {
			mockPost = makePost({
				owner: {
					...makePost().owner,
					is_brand_system_user: true,
				},
			});
			render(<PostInfo {...defaultProps} />);
			expect(screen.getByText('Brand')).toBeInTheDocument();
		});

		it('does not show "Brand" badge when owner is not a brand system user', () => {
			render(<PostInfo {...defaultProps} />);
			expect(screen.queryByText('Brand')).not.toBeInTheDocument();
		});
	});
});
