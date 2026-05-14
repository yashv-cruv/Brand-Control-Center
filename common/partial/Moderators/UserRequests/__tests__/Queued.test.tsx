import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/moderation', () => ({
	ksCbPendingRequestsAPI: vi.fn(),
	getCommunityMemberRequestsAPI: vi.fn(),
	getGroupMemberRequestsAPI: vi.fn(),
	ksCbRequestActionAPI: vi.fn(),
	communityMemberReqActionAPI: vi.fn(),
	groupMemberReqActionAPI: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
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
	default: ({ inButton }: { color?: string; inButton?: boolean; isSmall?: boolean }) => (
		<span data-testid={inButton ? 'spinner-btn' : 'spinner'} />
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

// ─── Data constants mock ──────────────────────────────────────────────────────
vi.mock('@common/partial/Moderators/data', () => ({
	USER_REQ_QUEUED_COLUMNS: {
		creator: [{ id: 'creator-col' }],
		other: [{ id: 'other-col' }],
	},
}));

// ─── UserRequestsQueuedTable mock (capture callbacks) ─────────────────────────
let capturedProcessUserRequestAction:
	| ((list: any[], isApproved?: boolean) => Promise<string>)
	| null = null;
let capturedOnRowSelect: ((rows: any) => void) | null = null;
let capturedRequestType: number | null = null;
let capturedColumns: any[] | null = null;

vi.mock('@common/partial/Moderators/UserRequests/QueueDataTable', () => ({
	default: ({
		processUserRequestAction,
		onRowSelect,
		requestType,
		columns,
	}: {
		data: any[];
		columns: any[];
		processUserRequestAction: (list: any[], isApproved?: boolean) => Promise<string>;
		noOfData: number;
		selectedRows: any[];
		onRowSelect: (rows: any) => void;
		setPaginationConfig: (config: any) => void;
		requestType: number;
	}) => {
		capturedProcessUserRequestAction = processUserRequestAction;
		capturedOnRowSelect = onRowSelect;
		capturedRequestType = requestType;
		capturedColumns = columns;
		return <div data-testid='queued-table' data-request-type={requestType} />;
	},
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	default: ({ title }: { title: string }) => <div data-testid='empty-state'>{title}</div>,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	default: () => <div data-testid='no-results' />,
}));

// ─── HeaderSection mock (capture callbacks + render bulkApproveReject) ────────
let capturedSetPaginationConfig: ((config: any) => void) | null = null;
let capturedOnFilterChange: (() => void) | null = null;

vi.mock('../HeaderSection', () => ({
	default: ({
		approveRejectComponent,
		setPaginationConfig,
		isDisabled,
		onFilterChange,
	}: {
		paginationConfig: any;
		approveRejectComponent?: React.ReactNode;
		setPaginationConfig: (config: any) => void;
		isDisabled: boolean;
		onFilterChange: () => void;
	}) => {
		capturedSetPaginationConfig = setPaginationConfig;
		capturedOnFilterChange = onFilterChange;
		return (
			<div data-testid='header-section' data-disabled={String(isDisabled)}>
				{approveRejectComponent ?? null}
			</div>
		);
	},
}));

// ─── Functions mock ───────────────────────────────────────────────────────────
vi.mock('../../functions', () => ({
	formatDateRange: vi.fn(() => ({})),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import Queued from '../Queued';
import {
	ksCbPendingRequestsAPI,
	getCommunityMemberRequestsAPI,
	getGroupMemberRequestsAPI,
	ksCbRequestActionAPI,
	communityMemberReqActionAPI,
	groupMemberReqActionAPI,
} from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockQueuedItem = {
	user_details: { uuid: 'uuid-1', nickname: 'user1' },
	community: { uuid: 'community-uuid-1' },
	group: { uuid: 'group-uuid-1' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveKsApiWith = (result = [mockQueuedItem], count = 1) =>
	(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result, count },
	});

const resolveKsApiEmpty = () =>
	(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { result: [], count: 0 },
	});

const rejectKsApi = () =>
	(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const resolveActionApiSuccess = (api: ReturnType<typeof vi.fn>) =>
	api.mockResolvedValue({ data: { code: 200 } });

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Queued (UserRequests)', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetPaginationConfig = null;
		capturedOnFilterChange = null;
		capturedProcessUserRequestAction = null;
		capturedOnRowSelect = null;
		capturedRequestType = null;
		capturedColumns = null;
	});

	// ─── Initial loading state ────────────────────────────────────────────────
	describe('Initial loading state', () => {
		it('renders spinner before API resolves', () => {
			resolveKsApiWith();
			render(<Queued />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render the table during initial load', () => {
			resolveKsApiWith();
			render(<Queued />);
			expect(screen.queryByTestId('queued-table')).not.toBeInTheDocument();
		});

		it('does not render empty state during initial load', () => {
			resolveKsApiWith();
			render(<Queued />);
			expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when API returns count=0 with no active filters', async () => {
			resolveKsApiEmpty();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('renders the correct EmptyState title', async () => {
			resolveKsApiEmpty();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByText('There are no user requests!')).toBeInTheDocument();
			});
		});

		it('does not render the table in empty state', async () => {
			resolveKsApiEmpty();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.queryByTestId('queued-table')).not.toBeInTheDocument();
		});

		it('shows EmptyState when API call rejects', async () => {
			rejectKsApi();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('passes isDisabled=true to HeaderSection in empty state', async () => {
			resolveKsApiEmpty();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('empty-state'));
			expect(screen.getByTestId('header-section').dataset.disabled).toBe('true');
		});
	});

	// ─── No-results state ─────────────────────────────────────────────────────
	describe('No-results state', () => {
		it('shows NoResultsState when count=0 and a filter (queryString) is active', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'search term',
					limit: 10,
					pageNo: 1,
					requestType: 1,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});

		it('does not render the table in no-results state', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'no match',
					limit: 10,
					pageNo: 1,
					requestType: 1,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByTestId('queued-table')).not.toBeInTheDocument();
		});
	});

	// ─── Loading state (after filter change) ──────────────────────────────────
	describe('Loading state (after filter change)', () => {
		it('shows spinner in CardBody when onFilterChange is called', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnFilterChange!();
			});

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('shows spinner alongside HeaderSection (not the full-page initial spinner)', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnFilterChange!();
			});

			expect(screen.getByTestId('header-section')).toBeInTheDocument();
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Success state ────────────────────────────────────────────────────────
	describe('Success state', () => {
		it('renders UserRequestsQueuedTable when API returns data', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('queued-table')).toBeInTheDocument();
			});
		});

		it('renders PaginationButtons when noOfQueued > 0', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('does not render PaginationButtons in no-results state (count=0 with filter)', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			(ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [], count: 0 },
			});
			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: 'no match',
					limit: 10,
					pageNo: 1,
					requestType: 1,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => screen.getByTestId('no-results'));
			expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
		});

		it('passes requestType=1 to table on initial render', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));
			expect(capturedRequestType).toBe(1);
		});

		it('passes creator columns when requestType=1', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));
			expect(capturedColumns).toEqual([{ id: 'creator-col' }]);
		});

		it('passes other columns when requestType=2', async () => {
			resolveKsApiWith();
			(getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockQueuedItem], count: 1 },
			});
			render(<Queued />);

			// Wait for initial load so HeaderSection (and capturedSetPaginationConfig) is available
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 2,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => {
				expect(capturedColumns).toEqual([{ id: 'other-col' }]);
			});
		});

		it('passes isDisabled=false to HeaderSection in success state', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));
			expect(screen.getByTestId('header-section').dataset.disabled).toBe('false');
		});
	});

	// ─── Row selection and bulk actions ───────────────────────────────────────
	describe('Row selection and bulk actions', () => {
		it('does not show Approve/Reject when no rows are selected', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));
			expect(screen.queryByText('Approve')).not.toBeInTheDocument();
			expect(screen.queryByText('Reject')).not.toBeInTheDocument();
		});

		it('shows Approve and Reject buttons when rows are selected', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			expect(screen.getByText('Approve')).toBeInTheDocument();
			expect(screen.getByText('Reject')).toBeInTheDocument();
		});

		it('hides Approve/Reject buttons after rows are deselected', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			await act(async () => {
				capturedOnRowSelect!([]);
			});

			expect(screen.queryByText('Approve')).not.toBeInTheDocument();
		});

		it('calls ksCbRequestActionAPI with correct approve payload (requestType=1)', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith(); // re-fetch after action
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			expect(ksCbRequestActionAPI).toHaveBeenCalledWith({
				user_ids: ['uuid-1'],
				is_approved: true,
			});
		});

		it('calls ksCbRequestActionAPI with is_approved=false for Reject (requestType=1)', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Reject'));
			});

			expect(ksCbRequestActionAPI).toHaveBeenCalledWith({
				user_ids: ['uuid-1'],
				is_approved: false,
			});
		});

		it('shows approved notification after bulk approve', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith('Approved!', expect.any(String));
			});
		});

		it('clears selected rows after successful action', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedOnRowSelect!([mockQueuedItem]);
			});

			expect(screen.getByText('Approve')).toBeInTheDocument();

			await act(async () => {
				await userEvent.click(screen.getByText('Approve'));
			});

			await waitFor(() => {
				expect(screen.queryByText('Approve')).not.toBeInTheDocument();
			});
		});
	});

	// ─── processUserRequestAction (called from table) ─────────────────────────
	describe('processUserRequestAction', () => {
		it('returns "success" when action API responds with code 200', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			let result: string | undefined;
			await act(async () => {
				result = await capturedProcessUserRequestAction!([mockQueuedItem], true);
			});

			expect(result).toBe('success');
		});

		it('returns "failed" and shows error notification when action API throws', async () => {
			resolveKsApiWith();
			(ksCbRequestActionAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
				new Error('Network error'),
			);
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			let result: string | undefined;
			await act(async () => {
				result = await capturedProcessUserRequestAction!([mockQueuedItem], true);
			});

			expect(result).toBe('failed');
			expect(showNotification).toHaveBeenCalledWith('Error', 'Oops, something went wrong!');
		});

		it('calls communityMemberReqActionAPI with requests payload for requestType=2', async () => {
			resolveKsApiWith();
			(getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockQueuedItem], count: 1 },
			});
			resolveActionApiSuccess(communityMemberReqActionAPI as ReturnType<typeof vi.fn>);
			render(<Queued />);

			// Wait for initial ks load before switching requestType
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 2,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				await capturedProcessUserRequestAction!([mockQueuedItem], true);
			});

			expect(communityMemberReqActionAPI).toHaveBeenCalledWith({
				requests: [{ nickname: 'user1', community_uuid: 'community-uuid-1' }],
				action_type: 'approve',
			});
		});

		it('calls groupMemberReqActionAPI with requests payload for requestType=3', async () => {
			resolveKsApiWith();
			(getGroupMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockQueuedItem], count: 1 },
			});
			resolveActionApiSuccess(groupMemberReqActionAPI as ReturnType<typeof vi.fn>);
			render(<Queued />);

			// Wait for initial ks load before switching requestType
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 3,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				await capturedProcessUserRequestAction!([mockQueuedItem], false);
			});

			expect(groupMemberReqActionAPI).toHaveBeenCalledWith({
				requests: [{ nickname: 'user1', loop_uuid: 'group-uuid-1' }],
				action_type: 'reject',
			});
		});

		it('shows deleted notification when reject action succeeds', async () => {
			resolveKsApiWith();
			resolveActionApiSuccess(ksCbRequestActionAPI as ReturnType<typeof vi.fn>);
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				await capturedProcessUserRequestAction!([mockQueuedItem], false);
			});

			expect(showNotification).toHaveBeenCalledWith('Deleted!', expect.any(String));
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('advances page when Next is clicked', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveKsApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => expect(ksCbPendingRequestsAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.page_no).toBe(2);
		});

		it('updates limit when perPage is changed', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveKsApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(ksCbPendingRequestsAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.limit).toBe(20);
		});

		it('resets page to 1 when perPage changes', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => screen.getByTestId('pagination-buttons'));

			resolveKsApiWith();
			await act(async () => {
				await userEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => expect(ksCbPendingRequestsAPI).toHaveBeenCalledTimes(2));
			const secondCall = (ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mock
				.calls[1][0];
			expect(secondCall.page_no).toBe(1);
		});
	});

	// ─── API routing by requestType ───────────────────────────────────────────
	describe('API routing by requestType', () => {
		it('calls ksCbPendingRequestsAPI by default (requestType=1)', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => expect(ksCbPendingRequestsAPI).toHaveBeenCalled());
			expect(getCommunityMemberRequestsAPI).not.toHaveBeenCalled();
			expect(getGroupMemberRequestsAPI).not.toHaveBeenCalled();
		});

		it('calls getCommunityMemberRequestsAPI when requestType changes to 2', async () => {
			resolveKsApiWith();
			(getCommunityMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockQueuedItem], count: 1 },
			});
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 2,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => {
				expect(getCommunityMemberRequestsAPI).toHaveBeenCalled();
			});
		});

		it('calls getGroupMemberRequestsAPI when requestType changes to 3', async () => {
			resolveKsApiWith();
			(getGroupMemberRequestsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
				code: 200,
				data: { result: [mockQueuedItem], count: 1 },
			});
			render(<Queued />);
			await waitFor(() => screen.getByTestId('queued-table'));

			await act(async () => {
				capturedSetPaginationConfig!({
					queryString: null,
					limit: 10,
					pageNo: 1,
					requestType: 3,
					sort_by: null,
					sort_dir: null,
				});
			});

			await waitFor(() => {
				expect(getGroupMemberRequestsAPI).toHaveBeenCalled();
			});
		});

		it('sends default page_no=1 and limit=10 on initial call', async () => {
			resolveKsApiWith();
			render(<Queued />);
			await waitFor(() => expect(ksCbPendingRequestsAPI).toHaveBeenCalled());
			const payload = (ksCbPendingRequestsAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(payload.page_no).toBe(1);
			expect(payload.limit).toBe(10);
		});
	});
});
