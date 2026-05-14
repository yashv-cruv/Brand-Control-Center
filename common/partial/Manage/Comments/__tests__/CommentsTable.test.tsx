import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommentsTable from '../CommentsTable';
import { CommentData } from '../type';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/comment', () => ({
	__esModule: true,
	deleteCommentAPI: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.jpg'),
	onImageError: vi.fn(),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: vi.fn((type: string, slug: string) => `https://example.com/${type}/${slug}`),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Provider mocks ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(() => ({ track: mockTrack })),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: vi.fn((path: string) => `/${path}`),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				posts: { path: 'manage/posts' },
			},
		},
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
		onClick?: (e?: any) => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		rounded?: number;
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
	DropdownItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string; className?: string; size?: string; color?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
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

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/AudioPlayer', () => ({
	__esModule: true,
	AudioPlayer: ({
		audioId,
	}: {
		audioId: string;
		comment?: any;
		url?: string;
		onPlay?: any;
		isPlaying?: boolean;
	}) => <div data-testid={`audio-player-${audioId}`}>Audio Player</div>,
}));

vi.mock('@common/partial/ExpandableText', () => ({
	__esModule: true,
	default: ({ text }: { text: string }) => <div data-testid='expandable-text'>{text}</div>,
}));

vi.mock('@common/partial/TableCellWithAvatar', () => ({
	__esModule: true,
	default: ({
		title,
		subTitle,
	}: {
		title?: string;
		subTitle?: string;
		avatarImage?: any;
		redirectTo?: string;
		toolTipText?: string;
		hasTextTruncate?: boolean;
		subTitlePrefix?: string;
	}) => (
		<div data-testid='table-cell-avatar'>
			{title && <span data-testid='cell-title'>{title}</span>}
			{subTitle && <span data-testid='cell-subtitle'>{subTitle}</span>}
		</div>
	),
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onClose,
		onProceed,
		items,
	}: {
		isOpen: boolean;
		config: any;
		items?: { id?: string };
		isLoading?: boolean;
		onClose: () => void;
		onProceed?: (id: any) => void;
	}) =>
		isOpen ? (
			<div data-testid='delete-modal'>
				<span data-testid='delete-comment-id'>{items?.id}</span>
				<button data-testid='delete-confirm' onClick={() => onProceed?.(items?.id)}>
					Delete
				</button>
				<button data-testid='delete-cancel' onClick={onClose}>
					Cancel
				</button>
			</div>
		) : null,
}));

// ─── CommentVideoModal mock ───────────────────────────────────────────────────
vi.mock('@common/partial/Manage/Comments/CommentVideoModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
	}: {
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		selectedComment: any;
	}) =>
		isOpen ? (
			<div data-testid='video-modal'>
				<button data-testid='close-video-modal' onClick={() => setIsOpen(false)}>
					Close
				</button>
			</div>
		) : null,
}));

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({ children, href }: { children: React.ReactNode; href: string }) => (
		<a href={href}>{children}</a>
	),
}));

// ─── modalConfigs mock ────────────────────────────────────────────────────────
vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteComment: {
			id: 'delete-comment',
			title: 'Delete Comment',
			message: 'Are you sure?',
			buttons: [],
		},
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteCommentAPI } from '@lib/api/comment';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockDeleteCommentAPI = deleteCommentAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const makeCommentData = (overrides: Partial<CommentData> = {}): CommentData => ({
	brand: {
		brand_seq_id: 1,
		logo: 'http://example.com/logo.jpg',
		master_user_uuid: 'uuid-1',
		name: 'Test Brand',
		nickname: 'testbrand',
		_id: 'brand-1',
		subdomain: 'test',
	},
	comment: {
		id: 'comment-1',
		comment_text: 'This is a text comment',
		comment: [],
		created_at: '2024-01-01T00:00:00Z',
		no_of_sparks: 5,
		type: 3,
		video_url_m3u8: null,
		url: null,
		thumbnail: null,
		metadata: null,
	},
	comment_owner: {
		id: 'user-1',
		name: 'John Doe',
		nickname: 'johndoe',
		is_avatar: false,
		profile_image: 'http://example.com/avatar.jpg',
		profile_image_s: 'http://example.com/avatar_s.jpg',
		is_brand_system_user: false,
		brand: { brand_id: 1, brand_slug: 'test' },
	},
	conversation_video: {
		id: 'video-1',
		description_text: 'Test video description',
		description_data: null,
		created_at: '2024-01-01T00:00:00Z',
		thumbnail_url: 'http://example.com/thumb.jpg',
		thumbnail_url_s: 'http://example.com/thumb_s.jpg',
		thumbnail_url_l: 'http://example.com/thumb_l.jpg',
	},
	group: {
		id: 'group-1',
		name: 'Test Group',
		description: 'Group description',
	},
	community: {
		community_id: 'community-1',
		name: 'Test Community',
		handle: 'testcommunity',
		color_code: '#000',
		text_color_code: '#fff',
		dp: null,
		dp_s: null,
		dp_m: null,
		dp_l: null,
	},
	...overrides,
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommentsTable', () => {
	const mockSetPaginationConfig = vi.fn();
	const mockSetCommentData = vi.fn();

	const defaultProps = {
		commentData: [] as CommentData[],
		setCommentData: mockSetCommentData,
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
		mockDeleteCommentAPI.mockResolvedValue(true);
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders "Comments" column header', () => {
			render(<CommentsTable {...defaultProps} />);
			expect(screen.getByText('Comments')).toBeInTheDocument();
		});

		it('renders "Posted In" column header', () => {
			render(<CommentsTable {...defaultProps} />);
			expect(screen.getByText('Posted In')).toBeInTheDocument();
		});

		it('renders "Groups" column header', () => {
			render(<CommentsTable {...defaultProps} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
		});

		it('renders "Communities" column header', () => {
			render(<CommentsTable {...defaultProps} />);
			expect(screen.getByText('Communities')).toBeInTheDocument();
		});

		it('renders "Brand Destination" column header', () => {
			render(<CommentsTable {...defaultProps} />);
			expect(screen.getByText('Brand Destination')).toBeInTheDocument();
		});

		it('renders sort icons on sortable columns', () => {
			render(<CommentsTable {...defaultProps} />);
			const sortIcons = screen.getAllByTestId('custom-sort');
			expect(sortIcons.length).toBeGreaterThan(0);
		});
	});

	// ─── Row rendering ────────────────────────────────────────────────────────
	describe('Row rendering', () => {
		it('renders empty table body when commentData is empty', () => {
			render(<CommentsTable {...defaultProps} commentData={[]} />);
			const rows = screen.getAllByRole('row');
			expect(rows).toHaveLength(1); // only header row
		});

		it('renders a row for each comment', () => {
			render(
				<CommentsTable
					{...defaultProps}
					commentData={[
						makeCommentData(),
						makeCommentData({
							comment: { ...makeCommentData().comment, id: 'comment-2' },
						}),
					]}
				/>,
			);
			const rows = screen.getAllByRole('row');
			expect(rows).toHaveLength(3); // header + 2 data rows
		});

		it('renders comment owner name when name is present', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('renders comment owner nickname when name is absent', () => {
			render(
				<CommentsTable
					{...defaultProps}
					commentData={[
						makeCommentData({
							comment_owner: {
								...makeCommentData().comment_owner,
								name: '',
							},
						}),
					]}
				/>,
			);
			expect(screen.getByText('johndoe')).toBeInTheDocument();
		});

		it('renders group name in the Groups column', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByText('Test Group')).toBeInTheDocument();
		});

		it('renders spark count for each comment', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByText('5 Sparks')).toBeInTheDocument();
		});

		it('renders video description in Posted In column', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByText('Test video description')).toBeInTheDocument();
		});
	});

	// ─── Comment type rendering ───────────────────────────────────────────────
	describe('Comment type rendering', () => {
		it('renders ExpandableText for text comments (type 3)', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByTestId('expandable-text')).toBeInTheDocument();
			expect(screen.getByTestId('expandable-text').textContent).toBe(
				'This is a text comment',
			);
		});

		it('renders AudioPlayer for audio comments (type 2)', () => {
			const audioComment = makeCommentData({
				comment: {
					...makeCommentData().comment,
					type: 2,
					url: 'http://example.com/audio.mp3',
				},
			});
			render(<CommentsTable {...defaultProps} commentData={[audioComment]} />);
			expect(screen.getByTestId('audio-player-comment-1')).toBeInTheDocument();
		});

		it('renders play icon for video comments (type 1)', () => {
			const videoComment = makeCommentData({
				comment: {
					...makeCommentData().comment,
					type: 1,
					url: 'http://example.com/video.mp4',
					thumbnail: 'http://example.com/thumb.jpg',
				},
			});
			render(<CommentsTable {...defaultProps} commentData={[videoComment]} />);
			expect(screen.getByTestId('icon-PlayCircleOutline')).toBeInTheDocument();
		});

		it('opens video modal when video comment thumbnail is clicked', () => {
			const videoComment = makeCommentData({
				comment: {
					...makeCommentData().comment,
					type: 1,
					url: 'http://example.com/video.mp4',
					thumbnail: 'http://example.com/thumb.jpg',
				},
			});
			render(<CommentsTable {...defaultProps} commentData={[videoComment]} />);
			const playIconContainer = screen.getByTestId('icon-PlayCircleOutline').closest('div');
			fireEvent.click(playIconContainer!);
			expect(screen.getByTestId('video-modal')).toBeInTheDocument();
		});

		it('does not render audio or video player for text comments (type 3)', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.queryByTestId('audio-player-comment-1')).not.toBeInTheDocument();
			expect(screen.queryByTestId('icon-PlayCircleOutline')).not.toBeInTheDocument();
		});
	});

	// ─── Sorting ──────────────────────────────────────────────────────────────
	describe('Sorting', () => {
		it('calls setPaginationConfig with asc when Comments header is clicked first time', () => {
			render(<CommentsTable {...defaultProps} />);
			const commentsHeader = screen.getByText('Comments').closest('th');
			fireEvent.click(commentsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'comments', sortDir: 'asc' }),
			);
		});

		it('calls setPaginationConfig with desc when Comments header is clicked while already asc', () => {
			render(
				<CommentsTable
					{...defaultProps}
					paginationConfig={{
						...mockPaginationConfig,
						sortBy: 'comments',
						sortDir: 'asc',
					}}
				/>,
			);
			const commentsHeader = screen.getByText('Comments').closest('th');
			fireEvent.click(commentsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'comments', sortDir: 'desc' }),
			);
		});

		it('resets sort when Comments header is clicked while already desc', () => {
			render(
				<CommentsTable
					{...defaultProps}
					paginationConfig={{
						...mockPaginationConfig,
						sortBy: 'comments',
						sortDir: 'desc',
					}}
				/>,
			);
			const commentsHeader = screen.getByText('Comments').closest('th');
			fireEvent.click(commentsHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('calls setPaginationConfig with brands key when Brand Destination header is clicked', () => {
			render(<CommentsTable {...defaultProps} />);
			const brandHeader = screen.getByText('Brand Destination').closest('th');
			fireEvent.click(brandHeader!);
			expect(mockSetPaginationConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'brands', sortDir: 'asc' }),
			);
		});

		it('shows active sort icon with direction for currently sorted column', () => {
			render(
				<CommentsTable
					{...defaultProps}
					paginationConfig={{
						...mockPaginationConfig,
						sortBy: 'comments',
						sortDir: 'asc',
					}}
				/>,
			);
			const activeSortIcon = screen
				.getAllByTestId('custom-sort')
				.find((el) => el.getAttribute('data-dir') === 'asc');
			expect(activeSortIcon).toBeDefined();
		});
	});

	// ─── Action menu ──────────────────────────────────────────────────────────
	describe('Action menu', () => {
		it('renders dropdown action menu for each comment row', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByTestId('dropdown')).toBeInTheDocument();
		});

		it('renders Delete Comment button in action menu', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.getByText('Delete Comment')).toBeInTheDocument();
		});

		it('disables delete button when hasPermission("comments", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'comments' && action === 'delete') return false;
				return true;
			});
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			const deleteButton = screen.getByText('Delete Comment').closest('button');
			expect(deleteButton).toBeDisabled();
		});

		it('enables delete button when hasPermission("comments", "delete") returns true', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			const deleteButton = screen.getByText('Delete Comment').closest('button');
			expect(deleteButton).not.toBeDisabled();
		});
	});

	// ─── Delete comment ───────────────────────────────────────────────────────
	describe('Delete comment', () => {
		it('does not show delete modal initially', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when Delete Comment is clicked', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
		});

		it('passes correct comment id to delete modal', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			expect(screen.getByTestId('delete-comment-id').textContent).toBe('comment-1');
		});

		it('calls deleteCommentAPI with correct payload on confirm', async () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			fireEvent.click(screen.getByTestId('delete-confirm'));
			await waitFor(() => {
				expect(mockDeleteCommentAPI).toHaveBeenCalledWith({
					comment_id: 'comment-1',
				});
			});
		});

		it('closes delete modal after successful deletion', async () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
			fireEvent.click(screen.getByTestId('delete-confirm'));
			await waitFor(() => {
				expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
			});
		});

		it('shows success notification after successful deletion', async () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			fireEvent.click(screen.getByTestId('delete-confirm'));
			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Comment deleted',
					expect.stringContaining('John Doe'),
				);
			});
		});

		it('uses nickname in notification when owner has no name', async () => {
			const commentWithNickname = makeCommentData({
				comment_owner: {
					...makeCommentData().comment_owner,
					name: '',
				},
			});
			render(<CommentsTable {...defaultProps} commentData={[commentWithNickname]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			fireEvent.click(screen.getByTestId('delete-confirm'));
			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Comment deleted',
					expect.stringContaining('johndoe'),
				);
			});
		});

		it('calls rudder track event with comment id after deletion', async () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			fireEvent.click(screen.getByTestId('delete-confirm'));
			await waitFor(() => {
				expect(mockTrack).toHaveBeenCalledWith('CommentDeleted', {
					Comment_id: 'comment-1',
				});
			});
		});

		it('closes delete modal when Cancel is clicked', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('does not call deleteCommentAPI when modal is closed without confirming', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			fireEvent.click(screen.getByText('Delete Comment'));
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(mockDeleteCommentAPI).not.toHaveBeenCalled();
		});
	});

	// ─── Video modal ──────────────────────────────────────────────────────────
	describe('Video modal', () => {
		it('does not show video modal initially', () => {
			render(<CommentsTable {...defaultProps} commentData={[makeCommentData()]} />);
			expect(screen.queryByTestId('video-modal')).not.toBeInTheDocument();
		});

		it('closes video modal when close button is clicked', () => {
			const videoComment = makeCommentData({
				comment: {
					...makeCommentData().comment,
					type: 1,
					url: 'http://example.com/video.mp4',
					thumbnail: 'http://example.com/thumb.jpg',
				},
			});
			render(<CommentsTable {...defaultProps} commentData={[videoComment]} />);
			fireEvent.click(screen.getByTestId('icon-PlayCircleOutline').closest('div')!);
			expect(screen.getByTestId('video-modal')).toBeInTheDocument();
			fireEvent.click(screen.getByTestId('close-video-modal'));
			expect(screen.queryByTestId('video-modal')).not.toBeInTheDocument();
		});
	});
});
