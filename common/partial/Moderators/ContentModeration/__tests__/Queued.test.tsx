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
	reportedContentsAPI: vi.fn(),
	reportedContentsActionAPI: vi.fn(),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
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

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall }: { isSmall?: boolean }) => (
		<div data-testid={isSmall ? 'spinner-small' : 'spinner'} />
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
	}) => (
		<button onClick={onClick} disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

// ─── Data constants mock ──────────────────────────────────────────────────────
vi.mock('@common/partial/Moderators/data', () => ({
	FILTER_TABS_QUEUED_MODERATION: [],
	QUEUED_COLUMNS_MODERATION: [],
}));

// ─── QueuedDataTable mock (capture callbacks) ─────────────────────────────────
let capturedOnSelectedRows: ((selected: any) => void) | null = null;
let capturedOnSetIsDeleteModalOpen: ((status: boolean) => void) | null = null;
let capturedOnSetItemIntoAction: ((id: string[], type: number, kind: string) => void) | null = null;
let capturedOnResponse: (() => void) | null = null;

vi.mock('@common/partial/Moderators/ContentModeration/QueuedDataTable', () => ({
	default: ({
		onSelectedRows,
		onSetIsDeleteModalOpen,
		onSetItemIntoAction,
		onResponse,
	}: {
		onSelectedRows: (selected: any) => void;
		onSetIsDeleteModalOpen: (status: boolean) => void;
		onSetItemIntoAction: (id: string[], type: number, kind: string) => void;
		onResponse: () => void;
	}) => {
		capturedOnSelectedRows = onSelectedRows;
		capturedOnSetIsDeleteModalOpen = onSetIsDeleteModalOpen;
		capturedOnSetItemIntoAction = onSetItemIntoAction;
		capturedOnResponse = onResponse;
		return <div data-testid='queued-data-table' />;
	},
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results' /> : null,
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	default: ({ title }: { title: string }) => <div data-testid='empty-state'>{title}</div>,
}));

// ─── PostDeleteModal mock (capture callbacks) ─────────────────────────────────
let capturedDeleteOnSuccess: (() => void) | null = null;

vi.mock('../../PostDeleteModal', () => ({
	default: ({
		isOpen,
		onSuccess,
		postId,
	}: {
		isOpen: boolean;
		onSuccess: () => void;
		postId: string[];
		type: string;
		setIsOpen: (v: boolean) => void;
	}) => {
		capturedDeleteOnSuccess = onSuccess;
		return isOpen ? (
			<div data-testid='post-delete-modal'>
				<span data-testid='delete-post-id'>{postId?.join(',')}</span>
				<button data-testid='confirm-delete' onClick={onSuccess}>
					Confirm
				</button>
			</div>
		) : null;
	},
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
import Queued from '../Queued';
import { reportedContentsAPI, reportedContentsActionAPI } from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockApiData = { result: [{ id: '1', title: 'Test Post' }], count: 1 };

const resolveApiWith = (data = mockApiData) =>
	(reportedContentsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ code: 200, data });

const resolveApiEmpty = () =>
	(reportedContentsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result: [], count: 0 },
	});

const rejectApi = () =>
	(reportedContentsAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Queued', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnSelectedRows = null;
		capturedOnSetIsDeleteModalOpen = null;
		capturedOnSetItemIntoAction = null;
		capturedOnResponse = null;
		capturedDeleteOnSuccess = null;
		capturedOnChangeSearch = null;
	});

	// ─── Initial loading state ─────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders loading spinner before API resolves', () => {
			resolveApiWith();
			render(<Queued />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the data table during initial load', () => {
			resolveApiWith();
			render(<Queued />);
			expect(screen.queryByTestId('queued-data-table')).not.toBeInTheDocument();
		});

		it('does not render empty state during initial load', () => {
			resolveApiWith();
			render(<Queued />);
			expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ───────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when API returns zero results with no active filters', async () => {
			resolveApiEmpty();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('renders the correct EmptyState title', async () => {
			resolveApiEmpty();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByText('All good!')).toBeInTheDocument();
			});
		});

		it('does not render the data table in empty state', async () => {
			resolveApiEmpty();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('queued-data-table')).not.toBeInTheDocument();
		});

		it('shows EmptyState when API call rejects', async () => {
			rejectApi();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});
	});

	// ─── Data loaded state ─────────────────────────────────────────────────────
	describe('Data loaded state', () => {
		it('renders QueuedDataTable when API returns data', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('queued-data-table')).toBeInTheDocument();
			});
		});

		it('renders PaginationButtons when data.count > 0', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('renders HeaderSection when no rows are selected', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('header-section')).toBeInTheDocument();
			});
		});

		it('does not render PaginationButtons when search returns zero results', async () => {
			// Initial load with data
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('header-section'));

			// Search returns 0 results — term in payload keeps loadState as ''
			(reportedContentsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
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

		it('does not render NoResultsState when data count > 0', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));
			expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
		});

		it('renders NoResultsState when count is 0 and not loading (search active)', async () => {
			// First render resolves with data so the full UI shows
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('header-section'));

			// Now trigger a search and respond with 0 results (term in payload → hasOnlyAllowedKeys=false)
			(reportedContentsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedOnChangeSearch!('no match');
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});

	// ─── Row selection: header buttons ────────────────────────────────────────
	describe('Row selection', () => {
		it('hides HeaderSection and shows Approve/Delete buttons when rows are selected', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			expect(screen.queryByTestId('header-section')).not.toBeInTheDocument();
			expect(screen.getByText('Approve')).toBeInTheDocument();
			expect(screen.getByText('Delete')).toBeInTheDocument();
		});

		it('shows HeaderSection again after rows are deselected', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			await act(async () => {
				capturedOnSelectedRows!([]);
			});

			expect(screen.getByTestId('header-section')).toBeInTheDocument();
		});
	});

	// ─── Approve functionality ────────────────────────────────────────────────
	describe('Approve functionality', () => {
		beforeEach(() => {
			(reportedContentsActionAPI as ReturnType<typeof vi.fn>).mockResolvedValue({});
		});

		it('calls reportedContentsActionAPI with correct approve payload on bulk Approve', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1', 'id-2']]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			expect(reportedContentsActionAPI).toHaveBeenCalledWith({
				ids: ['id-1', 'id-2'],
				action: 'approve',
			});
		});

		it('shows success notification after approval', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			await waitFor(() => {
				expect(showNotification).toHaveBeenCalled();
			});
		});

		it('clears selected rows after approval', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			expect(screen.getByText('Approve')).toBeInTheDocument();

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			await waitFor(() => {
				expect(screen.getByTestId('header-section')).toBeInTheDocument();
			});
		});

		it('calls reportedContentsActionAPI with approve payload from onSetItemIntoAction for post (type=2)', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSetItemIntoAction!(['post-id'], 2, 'approve');
			});

			expect(reportedContentsActionAPI).toHaveBeenCalledWith({
				ids: ['post-id'],
				action: 'approve',
			});
		});

		it('calls reportedContentsActionAPI with approve payload from onSetItemIntoAction for comment (type=3)', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSetItemIntoAction!(['comment-id'], 3, 'approve');
			});

			expect(reportedContentsActionAPI).toHaveBeenCalledWith({
				ids: ['comment-id'],
				action: 'approve',
			});
		});
	});

	// ─── Delete functionality ─────────────────────────────────────────────────
	describe('Delete functionality', () => {
		it('PostDeleteModal is closed on initial render', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('opens PostDeleteModal when Delete button is clicked', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Delete'));
			});

			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('passes selected ids to PostDeleteModal', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-abc', 'id-xyz']]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Delete'));
			});

			expect(screen.getByTestId('delete-post-id').textContent).toBe('id-abc,id-xyz');
		});

		it('closes PostDeleteModal and clears selection on delete success', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSelectedRows!([['id-1']]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Delete'));
			});

			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();

			await act(async () => {
				capturedDeleteOnSuccess!();
			});

			await waitFor(() => {
				expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
				expect(screen.getByTestId('header-section')).toBeInTheDocument();
			});
		});

		it('opens PostDeleteModal via onSetIsDeleteModalOpen callback from QueuedDataTable', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSetIsDeleteModalOpen!(true);
			});

			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('sets selectedIds via onSetItemIntoAction delete action (type=2)', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			await act(async () => {
				capturedOnSetItemIntoAction!(['post-99'], 2, 'delete');
			});

			await act(async () => {
				capturedOnSetIsDeleteModalOpen!(true);
			});

			expect(screen.getByTestId('delete-post-id').textContent).toBe('post-99');
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances page when Next is clicked', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => {
				expect(reportedContentsAPI).toHaveBeenCalledTimes(2);
			});
			const secondCall = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when perPage is changed', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => {
				expect(reportedContentsAPI).toHaveBeenCalledTimes(2);
			});
			const secondCall = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets to page 1 and limit 10 via onResponse callback', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-data-table'));

			resolveApiWith();
			await act(async () => {
				capturedOnResponse!();
			});

			await waitFor(() => {
				expect(reportedContentsAPI).toHaveBeenCalledTimes(2);
			});
			const latestCall = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls[1][0];
			expect(latestCall.page_no).toBe(1);
			expect(latestCall.limit).toBe(10);
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('updates searchInputVal when onChangeSearch is called from HeaderSection', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('header-section'));

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('test query');
			});

			await waitFor(() => {
				expect(screen.getByTestId('search-value').textContent).toBe('test query');
			});
		});

		it('passes search term to API when searching', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('header-section'));

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('hello');
			});

			await waitFor(() => {
				const calls = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls;
				const searchCall = calls.find((c) => c[0]?.term === 'hello');
				expect(searchCall).toBeDefined();
			});
		});

		it('resets page to 1 when a new search is triggered', async () => {
			resolveApiWith();
			render(<Queued />);

			// navigate to page 2 first
			await waitFor(() => screen.getByTestId('pagination-buttons'));
			resolveApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			resolveApiWith();
			await act(async () => {
				capturedOnChangeSearch!('search term');
			});

			await waitFor(() => {
				const calls = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls;
				const lastCall = calls[calls.length - 1][0];
				expect(lastCall.page_no).toBe(1);
			});
		});
	});

	// ─── API payload construction ─────────────────────────────────────────────
	describe('API payload construction', () => {
		it('calls reportedContentsAPI on mount', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(reportedContentsAPI).toHaveBeenCalled();
			});
		});

		it('sends default page_no=1 and limit=10 on initial call', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => expect(reportedContentsAPI).toHaveBeenCalled());
			const payload = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload.page_no).toBe(1);
			expect(payload.limit).toBe(10);
		});

		it('does not include term in payload when search is empty', async () => {
			resolveApiWith();
			render(<Queued />);
			await waitFor(() => expect(reportedContentsAPI).toHaveBeenCalled());
			const payload = (reportedContentsAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload).not.toHaveProperty('term');
		});
	});
});
