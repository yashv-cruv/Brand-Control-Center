import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupSubscribers from '../GroupSubscribers';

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
	getLoopSubscribersAPI: vi.fn(),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../../GroupSubscribersTable', () => ({
	__esModule: true,
	default: ({ data }: { data: any[]; paginationConfig: any; setPaginationConfig: any }) => (
		<div data-testid='subscribers-table'>
			<span data-testid='subscriber-count'>{data.length}</span>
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
	CardActions: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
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

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	__esModule: true,
	default: ({ title }: { title: string; iconName?: string; subTitle?: string }) => (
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
import { getLoopSubscribersAPI } from '@lib/api/manage';

const mockGetLoopSubscribersAPI = getLoopSubscribersAPI as ReturnType<typeof vi.fn>;

const makeSubscriber = (overrides: Partial<any> = {}): any => ({
	member_id: 'sub-1',
	name: 'Test Subscriber',
	nickname: 'testsubscriber',
	is_active_user: true,
	...overrides,
});

const makeApiResponse = (subscribers: any[] = [], no_of_data = 0) => ({
	code: 200,
	data: { subscribers, no_of_data },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupSubscribers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([], 0));
	});

	// ─── API call on mount ────────────────────────────────────────────────────
	describe('API call on mount', () => {
		it('calls getLoopSubscribersAPI on mount', async () => {
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			expect(mockGetLoopSubscribersAPI).toHaveBeenCalledWith(
				expect.objectContaining({ chat_id: 'group-1' }),
			);
		});

		it('passes page_no and limit to API', async () => {
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			expect(mockGetLoopSubscribersAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 1, limit: 10 }),
			);
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while fetching', () => {
			mockGetLoopSubscribersAPI.mockReturnValue(new Promise(() => {}));
			render(<GroupSubscribers groupId='group-1' />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows empty state when no subscribers and no search', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
				expect(screen.getByText('No subscribers')).toBeInTheDocument();
			});
		});
	});

	// ─── Subscribers table ────────────────────────────────────────────────────
	describe('Subscribers table', () => {
		it('shows subscribers table when subscribers exist', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([makeSubscriber()], 1));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('subscribers-table')).toBeInTheDocument();
			});
		});

		it('shows pagination when totalSubscribersCount > 0', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([makeSubscriber()], 7));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('pagination')).toBeInTheDocument();
				expect(screen.getByTestId('total-count').textContent).toBe('7');
			});
		});

		it('shows Subscribers title with count when > 0', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([makeSubscriber()], 6));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByText('Subscribers (6)')).toBeInTheDocument();
			});
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('shows search input when subscribers exist', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([makeSubscriber()], 1));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('search-input')).toBeInTheDocument();
			});
		});

		it('tracks SubscribersSearched event when searching', async () => {
			mockGetLoopSubscribersAPI.mockResolvedValue(makeApiResponse([makeSubscriber()], 1));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'alice' },
				});
			});
			expect(mockTrack).toHaveBeenCalledWith('SubscribersSearched', {
				subscribers_search: 'alice',
			});
		});

		it('hides subscribers table when search returns no results', async () => {
			mockGetLoopSubscribersAPI
				.mockResolvedValueOnce(makeApiResponse([makeSubscriber()], 1))
				.mockResolvedValueOnce(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'nonexistent' },
				});
			});
			await waitFor(() => {
				expect(screen.queryByTestId('subscribers-table')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows empty state on API error', async () => {
			mockGetLoopSubscribersAPI.mockRejectedValue(new Error('Network error'));
			await act(async () => {
				render(<GroupSubscribers groupId='group-1' />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});
	});
});
