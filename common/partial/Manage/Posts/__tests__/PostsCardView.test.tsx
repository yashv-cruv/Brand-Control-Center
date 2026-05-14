import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import PostsCardView from '../PostsCardView';

// ─── Store mock ───────────────────────────────────────────────────────────────
let mockSelectedPostIds: string[] = [];
const mockToggleSelectedPostId = vi.fn();
const mockSetSelectedPostIds = vi.fn();

vi.mock('@providers/stores/Manage/posts', () => ({
	__esModule: true,
	useManagePostsStore: vi.fn(() => ({
		selectedPostIds: mockSelectedPostIds,
		toggleSelectedPostId: mockToggleSelectedPostId,
		setSelectedPostIds: mockSetSelectedPostIds,
	})),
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

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('dayjs', () => ({
	__esModule: true,
	default: vi.fn(() => ({ format: vi.fn(() => '01 Jan, 2024') })),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color }: { color?: string }) => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: React.forwardRef(
		(
			{
				checked,
				onChange,
				className,
			}: { checked?: boolean; onChange?: () => void; className?: string },
			ref: React.Ref<HTMLInputElement>,
		) => (
			<input
				type='checkbox'
				ref={ref}
				data-testid='select-all-checkbox'
				checked={checked ?? false}
				onChange={onChange ?? (() => {})}
				className={className}
			/>
		),
	),
}));

// ─── PostTile mocks ───────────────────────────────────────────────────────────
vi.mock('@common/partial/PostTile', () => ({
	__esModule: true,
	PostTileWrapper: ({
		children,
	}: {
		children: React.ReactNode;
		thumbnail?: string;
		variant?: string;
	}) => <div data-testid='post-tile-wrapper'>{children}</div>,
	ManagePostOverlay: ({
		checkbox,
		deleteAction,
		postDetails,
	}: {
		paths: any;
		checkbox: { id: string; checked: boolean; onChange: () => void };
		deleteAction: () => void;
		postDetails: any;
	}) => (
		<div data-testid='manage-post-overlay'>
			<input
				type='checkbox'
				data-testid={`post-checkbox-${checkbox.id}`}
				checked={checkbox.checked}
				onChange={checkbox.onChange}
			/>
			<button data-testid={`delete-btn-${checkbox.id}`} onClick={deleteAction}>
				Delete
			</button>
		</div>
	),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: vi.fn((path: string) => `/${path}`),
	useBrandRouter: () => ({ push: vi.fn(), generatePath: vi.fn((p: string) => `/${p}`) }),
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
import showNotification from '@components/extras/showNotification';

const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const makePost = (overrides: Partial<any> = {}): any => ({
	post_id: 'post-1',
	description_text: 'Test post description',
	thumbnail_url: 'http://example.com/thumb.jpg',
	share_url: 'https://example.com/post-1',
	created_at: '2024-01-01T00:00:00Z',
	owner: {
		nickname: 'testuser',
		profile_image: 'http://example.com/avatar.jpg',
		is_avatar: false,
	},
	community: {
		dp: 'http://example.com/dp.jpg',
		dp_s: 'http://example.com/dp_s.jpg',
		handle: 'test-community',
		name: 'Test Community',
		type: 1,
	},
	loop: {
		chat_id: 'loop-1',
		name: 'Test Loop',
		actions: [],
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
describe('PostsCardView', () => {
	const mockDeletePost = vi.fn();
	const mockSetPaginationConfig = vi.fn();

	const defaultProps = {
		data: [] as any[],
		hasMore: false,
		isLoading: false,
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
		deletePost: mockDeletePost,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		mockSelectedPostIds = [];
		capturedDeleteOnSuccess = null;
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders without crashing', () => {
			const { container } = render(<PostsCardView {...defaultProps} />);
			expect(container).toBeTruthy();
		});

		it('renders a card tile for each post', () => {
			render(
				<PostsCardView
					{...defaultProps}
					data={[makePost(), makePost({ post_id: 'post-2' })]}
				/>,
			);
			expect(screen.getAllByTestId('post-tile-wrapper')).toHaveLength(2);
		});

		it('renders nothing when data is empty', () => {
			render(<PostsCardView {...defaultProps} data={[]} />);
			expect(screen.queryByTestId('post-tile-wrapper')).not.toBeInTheDocument();
		});

		it('does not show "Select all" when data is empty', () => {
			render(<PostsCardView {...defaultProps} data={[]} />);
			expect(screen.queryByText('Select all')).not.toBeInTheDocument();
		});

		it('shows "Select all" when there is at least one post', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			expect(screen.getByText('Select all')).toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner when isLoading is true', () => {
			render(<PostsCardView {...defaultProps} isLoading />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner when isLoading is false', () => {
			render(<PostsCardView {...defaultProps} isLoading={false} />);
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('shows spinner alongside existing posts when loading more', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} isLoading />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
			expect(screen.getByTestId('post-tile-wrapper')).toBeInTheDocument();
		});
	});

	// ─── Select all ───────────────────────────────────────────────────────────
	describe('Select all', () => {
		it('select-all checkbox is unchecked when no posts are selected', () => {
			mockSelectedPostIds = [];
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			const checkbox = screen.getByTestId('select-all-checkbox');
			expect(checkbox).not.toBeChecked();
		});

		it('select-all checkbox is checked when all posts are selected', () => {
			mockSelectedPostIds = ['post-1'];
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			const checkbox = screen.getByTestId('select-all-checkbox');
			expect(checkbox).toBeChecked();
		});

		it('calls setSelectedPostIds when select-all is clicked with none selected', () => {
			mockSelectedPostIds = [];
			render(
				<PostsCardView
					{...defaultProps}
					data={[makePost(), makePost({ post_id: 'post-2' })]}
				/>,
			);
			fireEvent.click(screen.getByTestId('select-all-checkbox'));
			expect(mockSetSelectedPostIds).toHaveBeenCalled();
		});

		it('calls setSelectedPostIds to deselect when all posts are already selected', () => {
			mockSelectedPostIds = ['post-1', 'post-2'];
			render(
				<PostsCardView
					{...defaultProps}
					data={[makePost(), makePost({ post_id: 'post-2' })]}
				/>,
			);
			fireEvent.click(screen.getByTestId('select-all-checkbox'));
			expect(mockSetSelectedPostIds).toHaveBeenCalled();
		});
	});

	// ─── Individual post checkbox ─────────────────────────────────────────────
	describe('Individual post checkbox', () => {
		it('calls toggleSelectedPostId when individual post checkbox is clicked', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('post-checkbox-post-1'));
			expect(mockToggleSelectedPostId).toHaveBeenCalledWith('post-1');
		});

		it('post checkbox is checked when post ID is in selectedPostIds', () => {
			mockSelectedPostIds = ['post-1'];
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			expect(screen.getByTestId('post-checkbox-post-1')).toBeChecked();
		});

		it('post checkbox is unchecked when post ID is not in selectedPostIds', () => {
			mockSelectedPostIds = [];
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			expect(screen.getByTestId('post-checkbox-post-1')).not.toBeChecked();
		});
	});

	// ─── Delete post ──────────────────────────────────────────────────────────
	describe('Delete post', () => {
		it('does not show delete modal initially', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when delete action is triggered', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('delete-btn-post-1'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('passes correct postId to the delete modal', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('delete-btn-post-1'));
			expect(screen.getByTestId('delete-post-id').textContent).toBe('post-1');
		});

		it('calls deletePost prop and showNotification on successful deletion', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('delete-btn-post-1'));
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
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('delete-btn-post-1'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
			act(() => {
				if (capturedDeleteOnSuccess) capturedDeleteOnSuccess();
			});
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('closes delete modal when cancel is clicked', () => {
			render(<PostsCardView {...defaultProps} data={[makePost()]} />);
			fireEvent.click(screen.getByTestId('delete-btn-post-1'));
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal for the correct post when multiple posts are rendered', () => {
			render(
				<PostsCardView
					{...defaultProps}
					data={[makePost(), makePost({ post_id: 'post-2' })]}
				/>,
			);
			fireEvent.click(screen.getByTestId('delete-btn-post-2'));
			expect(screen.getByTestId('delete-post-id').textContent).toBe('post-2');
		});
	});
});
