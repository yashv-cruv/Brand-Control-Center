import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/moderation', () => ({
	ksCbRequestHistoryAPI: vi.fn(),
	getCommunityMemberRequestsAPI: vi.fn(),
	getGroupMemberRequestsAPI: vi.fn(),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	CardBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-body'>{children}</div>
	),
	CardHeader: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-header'>{children}</div>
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
	default: () => <span data-testid='spinner' />,
}));

// ─── Data constants mock ──────────────────────────────────────────────────────
vi.mock('@common/partial/Moderators/data', () => ({
	USER_REQ_HISTORY_COLUMNS: [{ id: 'history-col' }],
	USER_REQ_HISTORY_FILTER_CONFIG: {},
}));

// ─── HistoryDataTable mock ─────────────────────────────────────────────────────
vi.mock('@common/partial/Moderators/UserRequests/HistoryDataTable', () => ({
	default: ({ data }: { columns: any[]; data: any[] }) => (
		<div data-testid='history-table'>
			<span data-testid='row-count'>{data.length}</span>
		</div>
	),
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	default: ({ title }: { title: string }) => <div data-testid='empty-state'>{title}</div>,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	default: () => <div data-testid='no-results' />,
}));

// ─── HeaderSection mock (capture callbacks) ───────────────────────────────────
let capturedSetPaginationConfig: ((config: any) => void) | null = null;
let capturedOnFilterChange: (() => void) | null = null;

vi.mock('../HeaderSection', () => ({
	default: ({
		setPaginationConfig,
		isDisabled,
		onFilterChange,
	}: {
		paginationConfig: any;
		setPaginationConfig: (config: any) => void;
		filterConfig: any;
		isDisabled: boolean;
		onFilterChange: () => void;
	}) => {
		capturedSetPaginationConfig = setPaginationConfig;
		capturedOnFilterChange = onFilterChange;
		return <div data-testid='header-section' data-disabled={String(isDisabled)} />;
	},
}));

// ─── Functions mock ───────────────────────────────────────────────────────────
vi.mock('../../functions', () => ({
	formatDateRange: vi.fn(() => ({})),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import History from '../History';
import {
	ksCbRequestHistoryAPI,
	getCommunityMemberRequestsAPI,
	getGroupMemberRequestsAPI,
} from '@lib/api/moderation';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockHistoryItem = { id: 'h-1', action: 'approved' };

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveHistoryApiWith = (result = [mockHistoryItem], count = 1) =>
	(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result, count },
	});

const resolveHistoryApiEmpty = () =>
	(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result: [], count: 0 },
	});

const rejectHistoryApi = () =>
	(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('History (UserRequests)', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetPaginationConfig = null;
		capturedOnFilterChange = null;
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before API resolves', () => {
			resolveHistoryApiWith();
			render(<History />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the history table during initial load', () => {
			resolveHistoryApiWith();
			render(<History />);
			expect(screen.queryByTestId('history-table')).not.toBeInTheDocument();
		});

		it('does not render empty state during initial load', () => {
			resolveHistoryApiWith();
			render(<History />);
			expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when API returns count=0 with no active filters', async () => {
			resolveHistoryApiEmpty();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('renders the correct EmptyState title', async () => {
			resolveHistoryApiEmpty();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByText('There are no user requests history!')).toBeInTheDocument();
			});
		});

		it('does not render the history table in empty state', async () => {
			resolveHistoryApiEmpty();
			render(<History />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('history-table')).not.toBeInTheDocument();
		});

		it('shows EmptyState when API call rejects', async () => {
			rejectHistoryApi();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('passes isDisabled=true to HeaderSection in empty state', async () => {
			resolveHistoryApiEmpty();
			render(<History />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.getByTestId('header-section').dataset.disabled).toBe('true');
		});
	});

	// ─── No-results state ─────────────────────────────────────────────────────
	describe('No-results state', () => {
		it('shows NoResultsState when count=0 and a filter (queryString) is active', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'search term',
					limit: 10,
					pageNo: 1,
					requestType: 1,
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});

		it('does not render the history table in no-results state', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'no match',
					limit: 10,
					pageNo: 1,
					requestType: 1,
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByTestId('history-table')).not.toBeInTheDocument();
		});

		it('does not render PaginationButtons in no-results state', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'no match',
					limit: 10,
					pageNo: 1,
					requestType: 1,
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});
	});

	// ─── Loading state (after filter change) ──────────────────────────────────
	describe('Loading state (after filter change)', () => {
		it('shows spinner in CardBody when onFilterChange is called', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedOnFilterChange!();
			});

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('keeps HeaderSection visible alongside the loading spinner', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedOnFilterChange!();
			});

			expect(screen.getByTestId('header-section')).toBeInTheDocument();
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Success state ────────────────────────────────────────────────────────
	describe('Success state', () => {
		it('renders HistoryDataTable when API returns data', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('history-table')).toBeInTheDocument();
			});
		});

		it('passes correct row count to HistoryDataTable', async () => {
			resolveHistoryApiWith([mockHistoryItem, { id: 'h-2' }], 2);
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('row-count').textContent).toBe('2');
			});
		});

		it('renders PaginationButtons when noOfHistories > 0', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('does not render PaginationButtons when noOfHistories is 0', async () => {
			resolveHistoryApiEmpty();
			render(<History />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});

		it('passes isDisabled=false to HeaderSection in success state', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));
			expect(screen.getByTestId('header-section').dataset.disabled).toBe('false');
		});

		it('HeaderSection is visible alongside the data table', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));
			expect(screen.getByTestId('header-section')).toBeInTheDocument();
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances page when Next is clicked', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveHistoryApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when perPage is changed', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveHistoryApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets page to 1 when perPage is changed', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveHistoryApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.page_no).toBe(1);
		});
	});

	// ─── API routing by requestType ───────────────────────────────────────────
	describe('API routing by requestType', () => {
		it('calls ksCbRequestHistoryAPI by default (requestType=1)', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalled());
			expect(getCommunityMemberRequestsAPI).not.toHaveBeenCalled();
			expect(getGroupMemberRequestsAPI).not.toHaveBeenCalled();
		});

		it('does NOT add is_history to payload for requestType=1', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalled());
			const payload = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload).not.toHaveProperty('is_history');
		});

		it('calls getCommunityMemberRequestsAPI when requestType changes to 2', async () => {
			resolveHistoryApiWith();
			(getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockHistoryItem], count: 1 },
			});
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 2,
				});
			});

			await waitFor(() => {
				expect(getCommunityMemberRequestsAPI).toHaveBeenCalled();
			});
		});

		it('adds is_history=true to payload for requestType=2', async () => {
			resolveHistoryApiWith();
			(getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockHistoryItem], count: 1 },
			});
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 2,
				});
			});

			await waitFor(() => expect(getCommunityMemberRequestsAPI).toHaveBeenCalled());
			const payload = (getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			expect(payload.is_history).toBe(true);
		});

		it('calls getGroupMemberRequestsAPI when requestType changes to 3', async () => {
			resolveHistoryApiWith();
			(getGroupMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockHistoryItem], count: 1 },
			});
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 3,
				});
			});

			await waitFor(() => {
				expect(getGroupMemberRequestsAPI).toHaveBeenCalled();
			});
		});

		it('adds is_history=true to payload for requestType=3', async () => {
			resolveHistoryApiWith();
			(getGroupMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockHistoryItem], count: 1 },
			});
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 3,
				});
			});

			await waitFor(() => expect(getGroupMemberRequestsAPI).toHaveBeenCalled());
			const payload = (getGroupMemberRequestsAPI as ReturnType<typeof vi.fn>).mock
				.calls[0][0];
			expect(payload.is_history).toBe(true);
		});
	});

	// ─── API payload construction ─────────────────────────────────────────────
	describe('API payload construction', () => {
		it('sends default page_no=1 and limit=10 on initial call', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalled());
			const payload = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload.page_no).toBe(1);
			expect(payload.limit).toBe(10);
		});

		it('does not include query_string when queryString is null', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalled());
			const payload = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload).not.toHaveProperty('query_string');
		});

		it('includes query_string in payload when queryString is set', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			resolveHistoryApiWith();
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'test query',
					limit: 10,
					pageNo: 1,
					requestType: 1,
				});
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.query_string).toBe('test query');
		});
	});

	// ─── Filter transformation ────────────────────────────────────────────────
	describe('Filter transformation', () => {
		it('transforms action filter: maps "approved" → status 2 and "rejected" → status 3', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			resolveHistoryApiWith();
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 1,
					filters: { action: ['approved', 'rejected'] },
				});
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.status).toEqual([2, 3]);
		});

		it('transforms type filter values to numbers', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			resolveHistoryApiWith();
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 1,
					filters: { type: ['2', '3'] },
				});
			});

			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.type).toEqual([2, 3]);
		});

		it('does not add status or type to payload when filters are absent', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => expect(ksCbRequestHistoryAPI).toHaveBeenCalled());
			const payload = (ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload).not.toHaveProperty('status');
			expect(payload).not.toHaveProperty('type');
		});

		it('marks state as no-results when active filter returns count=0', async () => {
			resolveHistoryApiWith();
			render(<History />);
			await waitFor(() => screen.getByTestId('history-table'));

			(ksCbRequestHistoryAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 1,
					filters: { action: ['approved'] },
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});
});
