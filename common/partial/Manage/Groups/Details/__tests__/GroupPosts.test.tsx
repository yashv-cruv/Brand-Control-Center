import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupPosts from '../GroupPosts';

// ─── Debounce mock — executes callback immediately ────────────────────────────
vi.mock('../../../../../../helpers/helpers', async (importOriginal) => {
	const actual = (await importOriginal()) as any;
	return {
		...actual,
		debounce: (fn: (...args: any[]) => void) => fn,
	};
});

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/manage', () => ({
	__esModule: true,
	getLoopPostsAPI: vi.fn(),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockPush = vi.fn();

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		push: mockPush,
		generatePath: vi.fn((p: string) => `/${p}`),
	}),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		curate: {
			subMenu: {
				importVideo: { path: 'curate/import-video' },
			},
		},
	},
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../../GroupPostsTable', () => ({
	__esModule: true,
	default: ({
		data,
		decreasePostsCount,
	}: {
		data: any[];
		setPosts: any;
		groupId: string;
		pinnedPosts: any[];
		setPinnedPosts: any;
		paginationConfig: any;
		setPaginationConfig: any;
		decreasePostsCount: () => void;
	}) => (
		<div data-testid='posts-table'>
			<span data-testid='posts-count'>{data.length}</span>
			<button data-testid='trigger-decrease' onClick={decreasePostsCount}>
				Decrease
			</button>
		</div>
	),
}));

vi.mock('@components/PaginationButtons', () => ({
	__esModule: true,
	default: ({
		data,
		currentPage,
		setCurrentPage,
	}: {
		data: number;
		label: string;
		setCurrentPage: (page: number) => void;
		currentPage: number;
		perPage: number;
		setPerPage: (n: number) => void;
	}) => (
		<div data-testid='pagination'>
			<span data-testid='total-count'>{data}</span>
			<button data-testid='next-page' onClick={() => setCurrentPage(currentPage + 1)}>
				Next
			</button>
		</div>
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardActions: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div>{children}</div>
	),
	CardBody: ({
		children,
	}: {
		children: React.ReactNode;
		isScrollable?: boolean;
		className?: string;
	}) => <div>{children}</div>,
	CardHeader: ({ children }: { children: React.ReactNode; className?: string }) => (
		<div>{children}</div>
	),
	CardLabel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardTitle: ({ children, tag }: { children: React.ReactNode; tag?: string }) => (
		<h5>{children}</h5>
	),
}));

vi.mock('@components/forms/SearchInput', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
	}: {
		id?: string;
		value?: string;
		onChange?: (val: string) => void;
		placeholder?: string;
	}) => (
		<input
			data-testid='search-input'
			value={value ?? ''}
			onChange={(e) => onChange && onChange(e.target.value)}
		/>
	),
}));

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
		className?: string;
	}) => (
		<button
			data-testid={`button-${typeof children === 'string' ? children.trim() : (icon ?? 'icon-btn')}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	__esModule: true,
	default: ({ title }: { title: string; iconName?: string; subTitle?: string; action?: any }) => (
		<div data-testid='empty-state'>
			<span>{title}</span>
		</div>
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results-state' /> : null,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getLoopPostsAPI } from '@lib/api/manage';
import { hasPermission } from '@common/function/permissionUtils';

const mockGetLoopPostsAPI = getLoopPostsAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makePost = (overrides: Partial<any> = {}): any => ({
	post_id: 'post-1',
	slug: 'test-post',
	is_pinned: false,
	description_text: 'Test post',
	...overrides,
});

const makeGroupDetails = (): any => ({
	chat_id: 'group-1',
	group: { group_name: 'Test Group', group_description: '' },
	community: { name: 'Test Community' },
});

const makeApiResponse = (posts: any[] = [], no_of_data = 0) => ({
	code: 200,
	data: { posts, no_of_data },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupPosts', () => {
	const mockDecreasePostsCount = vi.fn();

	const defaultProps = {
		groupDetails: makeGroupDetails(),
		decreasePostsCount: mockDecreasePostsCount,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
		mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([], 0));
	});

	// ─── API call on mount ────────────────────────────────────────────────────
	describe('API call on mount', () => {
		it('calls getLoopPostsAPI on mount with groupDetails.chat_id', async () => {
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			expect(mockGetLoopPostsAPI).toHaveBeenCalledWith(
				expect.objectContaining({ chat_id: 'group-1' }),
			);
		});

		it('passes page_no and limit to API', async () => {
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			expect(mockGetLoopPostsAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 1, limit: 10 }),
			);
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while fetching', () => {
			mockGetLoopPostsAPI.mockReturnValue(new Promise(() => {}));
			render(<GroupPosts {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows empty state when no posts and no search', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
				expect(screen.getByText('No posts')).toBeInTheDocument();
			});
		});
	});

	// ─── Posts table ──────────────────────────────────────────────────────────
	describe('Posts table', () => {
		it('shows posts table when posts exist', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('posts-table')).toBeInTheDocument();
			});
		});

		it('shows pagination when totalPostsCount > 0', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 5));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('pagination')).toBeInTheDocument();
				expect(screen.getByTestId('total-count').textContent).toBe('5');
			});
		});

		it('shows Posts title with count when > 0', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 4));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Posts (4)')).toBeInTheDocument();
			});
		});

		it('forwards decreasePostsCount to GroupPostsTable', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-decrease'));
			});
			expect(mockDecreasePostsCount).toHaveBeenCalled();
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('shows search input when posts exist', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('search-input')).toBeInTheDocument();
			});
		});

		it('tracks PostSearched event when searching', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'hello' },
				});
			});
			expect(mockTrack).toHaveBeenCalledWith('PostSearched', { post_search: 'hello' });
		});

		it('hides posts table when search returns no results', async () => {
			mockGetLoopPostsAPI
				.mockResolvedValueOnce(makeApiResponse([makePost()], 1))
				.mockResolvedValueOnce(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'nonexistent' },
				});
			});
			await waitFor(() => {
				expect(screen.queryByTestId('posts-table')).not.toBeInTheDocument();
			});
		});
	});

	// ─── New Post button ──────────────────────────────────────────────────────
	describe('New Post button', () => {
		it('renders New Post button when posts exist', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-New Post')).toBeInTheDocument();
			});
		});

		it('New Post button is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'posts' && action === 'create' ? false : true,
			);
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-New Post')).toBeDisabled();
			});
		});

		it('navigates to import video page when New Post is clicked', async () => {
			mockGetLoopPostsAPI.mockResolvedValue(makeApiResponse([makePost()], 1));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-New Post'));
			});
			expect(mockPush).toHaveBeenCalledWith('curate/import-video');
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows empty state on API error', async () => {
			mockGetLoopPostsAPI.mockRejectedValue(new Error('Network error'));
			await act(async () => {
				render(<GroupPosts {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});
	});
});
