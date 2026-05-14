import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── lodash debounce → synchronous for testing ────────────────────────────────
vi.mock('lodash', () => ({
	debounce: (fn: (...args: any[]) => any) => fn,
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/moderation', () => ({
	reportedContentsHistoryAPI: vi.fn(),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	CardBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-body'>{children}</div>
	),
	CardHeader: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='card-header' className={className}>
			{children}
		</div>
	),
}));

vi.mock('@components/PaginationButtons', () => ({
	default: ({
		currentPage,
		setCurrentPage,
		setPerPage,
	}: {
		currentPage: number;
		setCurrentPage: (page: number) => void;
		setPerPage: (limit: number) => void;
	}) => (
		<div data-testid='pagination-buttons'>
			<button data-testid='next-page' onClick={() => setCurrentPage(currentPage + 1)}>
				Next
			</button>
			<button data-testid='change-per-page' onClick={() => setPerPage(20)}>
				Per Page 20
			</button>
		</div>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

// ─── Data constants mock ──────────────────────────────────────────────────────
vi.mock('@common/partial/Moderators/data', () => ({
	FILTER_TABS_HISTORY_MODERATION: [],
	HISTORY_COLUMNS_MODERATION: [],
}));

// ─── HistoryDataTable mock ────────────────────────────────────────────────────
vi.mock('../HistoryDataTable', () => ({
	default: ({ noOfRecords }: { data: any[]; noOfRecords: number; columns: any[] }) => (
		<div data-testid='history-data-table'>
			<span data-testid='record-count'>{noOfRecords}</span>
		</div>
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results' /> : null,
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	default: ({ title }: { title: string }) => <div data-testid='empty-state'>{title}</div>,
}));

// ─── HeaderSection mock (capture callbacks) ───────────────────────────────────
let capturedOnChangeSearch: ((val: string) => void) | null = null;

vi.mock('../../HeaderSection', () => ({
	default: ({
		onChangeSearch,
		searchInputVal,
	}: {
		onChangeSearch: (val: string) => void;
		searchInputVal: string;
	}) => {
		capturedOnChangeSearch = onChangeSearch;
		return (
			<div data-testid='header-section'>
				<span data-testid='search-value'>{searchInputVal}</span>
			</div>
		);
	},
}));

// ─── Functions mock ───────────────────────────────────────────────────────────
vi.mock('../../functions', () => ({
	filterByType: vi.fn(() => []),
	formatDateRange: vi.fn(() => ({})),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import History from '../History';
import { reportedContentsHistoryAPI } from '@lib/api/moderation';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockApiData = { result: [{ id: '1', action: 'approved' }], count: 1 };

const resolveApiWith = (data = mockApiData) =>
	(reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data,
	});

const resolveApiEmpty = () =>
	(reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result: [], count: 0 },
	});

const rejectApi = () =>
	(reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
		new Error('API Error'),
	);

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('History', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnChangeSearch = null;
	});

	// ─── Initial loading state ─────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders loading spinner before API resolves', () => {
			resolveApiWith();
			render(<History />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the data table during initial load', () => {
			resolveApiWith();
			render(<History />);
			expect(screen.queryByTestId('history-data-table')).not.toBeInTheDocument();
		});

		it('does not render empty state during initial load', () => {
			resolveApiWith();
			render(<History />);
			expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ───────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when API returns zero results with no active filters', async () => {
			resolveApiEmpty();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('renders the correct EmptyState title', async () => {
			resolveApiEmpty();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByText('All good!')).toBeInTheDocument();
			});
		});

		it('does not render the data table in empty state', async () => {
			resolveApiEmpty();
			render(<History />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('history-data-table')).not.toBeInTheDocument();
		});

		it('shows EmptyState when API call rejects', async () => {
			rejectApi();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});
	});

	// ─── Data loaded state ─────────────────────────────────────────────────────
	describe('Data loaded state', () => {
		it('renders HistoryDataTable when API returns data', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('history-data-table')).toBeInTheDocument();
			});
		});

		it('passes noOfRecords correctly to HistoryDataTable', async () => {
			resolveApiWith({ result: [{ id: '1' }, { id: '2' }], count: 2 });
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('record-count').textContent).toBe('2');
			});
		});

		it('renders PaginationButtons when count > 0', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('renders HeaderSection in the full UI', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('header-section')).toBeInTheDocument();
			});
		});

		it('does not render PaginationButtons when search returns zero results', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('header-section'));

			(reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedOnChangeSearch!('no match');
			});

			await waitFor(() => {
				expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
			});
		});
	});

	// ─── NoResultsState ───────────────────────────────────────────────────────
	describe('NoResultsState', () => {
		it('shows NoResultsState when search is active and count is 0', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('header-section'));

			(reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedOnChangeSearch!('missing term');
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});

		it('does not show NoResultsState when count is 0 but search input is empty', async () => {
			// count=0 with no search → EmptyState path (loadState = 'empty')
			resolveApiEmpty();
			render(<History />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
		});

		it('does not show NoResultsState when data is present', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-data-table'));
			expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances page when Next is clicked', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => {
				expect(reportedContentsHistoryAPI).toHaveBeenCalledTimes(2);
			});
			const secondCall = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when perPage is changed', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => {
				expect(reportedContentsHistoryAPI).toHaveBeenCalledTimes(2);
			});
			const secondCall = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets page to 1 when perPage changes', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(reportedContentsHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.page_no).toBe(1);
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('updates searchInputVal when onChangeSearch is called', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('header-section'));

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('audit log');
			});

			await waitFor(() => {
				expect(screen.getByTestId('search-value').textContent).toBe('audit log');
			});
		});

		it('passes search term to API payload', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('header-section'));

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('deleted post');
			});

			await waitFor(() => {
				const calls = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock.calls;
				const searchCall = calls.find((c) => c[0]?.term === 'deleted post');
				expect(searchCall).toBeDefined();
			});
		});

		it('resets page to 1 when a new search is triggered', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			// Navigate to page 2
			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			// Trigger search — should reset to page 1
			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('some term');
			});

			await waitFor(() => {
				const calls = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock.calls;
				const lastCall = calls[calls.length - 1][0];
				expect(lastCall.page_no).toBe(1);
			});
		});
	});

	// ─── API payload construction ─────────────────────────────────────────────
	describe('API payload construction', () => {
		it('calls reportedContentsHistoryAPI on mount', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => {
				expect(reportedContentsHistoryAPI).toHaveBeenCalled();
			});
		});

		it('sends default page_no=1 and limit=10 on initial call', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => expect(reportedContentsHistoryAPI).toHaveBeenCalled());
			const payload = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			expect(payload.page_no).toBe(1);
			expect(payload.limit).toBe(10);
		});

		it('does not include term in payload when search is empty', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => expect(reportedContentsHistoryAPI).toHaveBeenCalled());
			const payload = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			expect(payload).not.toHaveProperty('term');
		});

		it('includes term in payload when search string is non-empty', async () => {
			resolveApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('header-section'));

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('hello');
			});

			await waitFor(() => {
				const calls = (reportedContentsHistoryAPI as ReturnType<typeof vi.fn>).mock.calls;
				const callWithTerm = calls.find((c) => c[0]?.term === 'hello');
				expect(callWithTerm).toBeDefined();
			});
		});
	});
});
