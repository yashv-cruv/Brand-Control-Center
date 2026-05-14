import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import UploadsLogs from '../UploadsLogs';

// ─── API mocks ────────────────────────────────────────────────────────────────
const mockGetUploadsDataLogsAPI = vi.fn();
vi.mock('@lib/api/engageEngine', () => ({
	__esModule: true,
	getUploadsDataLogsAPI: (...args: any[]) => mockGetUploadsDataLogsAPI(...args),
}));

const mockGetCommunityListAPI = vi.fn();
vi.mock('@common/partial/OnboardSteps/BuildCommunities/api', () => ({
	__esModule: true,
	getCommunityListAPI: (...args: any[]) => mockGetCommunityListAPI(...args),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetCommunityList = vi.fn();
vi.mock('@common/partial/OnboardSteps/BuildCommunities/store', () => ({
	__esModule: true,
	useBuildCommunitiesStore: (selector: (state: any) => any) =>
		selector({ setCommunityList: mockSetCommunityList }),
}));

// ─── showNotification mock ────────────────────────────────────────────────────
const mockShowNotification = vi.fn();
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: (...args: any[]) => mockShowNotification(...args),
}));

// ─── UploadsTable mock ────────────────────────────────────────────────────────
vi.mock('../UploadsTable', () => ({
	__esModule: true,
	default: ({ taskLogs }: { taskLogs: any[] }) => (
		<div data-testid='uploads-table' data-count={taskLogs?.length ?? 0} />
	),
}));

// ─── Layout mocks ─────────────────────────────────────────────────────────────
vi.mock('@layout/SubHeader/SubHeader', () => ({
	__esModule: true,
	SubHeaderLeft: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	SubHeaderRight: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card'>{children}</div>
	),
	CardBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-body'>{children}</div>
	),
	CardHeader: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-header'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
		<button onClick={onClick}>{children}</button>
	),
}));

vi.mock('@components/PaginationButtons', () => ({
	__esModule: true,
	default: ({ setCurrentPage, setPerPage, currentPage }: any) => (
		<div data-testid='pagination'>
			<button data-testid='next-page' onClick={() => setCurrentPage((currentPage ?? 1) + 1)}>
				Next
			</button>
			<button data-testid='change-per-page' onClick={() => setPerPage(25)}>
				25/page
			</button>
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: () => <span />,
}));

// ─── react-date-range mock ────────────────────────────────────────────────────
vi.mock('react-date-range', () => ({
	__esModule: true,
	DateRangePicker: () => <div data-testid='date-range-picker' />,
}));

// ─── Dropdown mocks ───────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	DropdownToggle: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	DropdownMenu: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

// ─── CustomSelect mock ────────────────────────────────────────────────────────
vi.mock('@components/CustomSelect', () => ({
	__esModule: true,
	default: ({ value, onChange, options }: any) => {
		const hasProcessing = options?.some((o: any) => o.value === 'processing');
		const testId = hasProcessing ? 'status-select' : 'source-select';
		return (
			<select data-testid={testId} value={value} onChange={(e) => onChange(e.target.value)}>
				{options?.map((opt: any) => (
					<option key={opt.value} value={opt.value}>
						{opt.label}
					</option>
				))}
			</select>
		);
	},
}));

// ─── Default API responses ────────────────────────────────────────────────────
const defaultLogsResponse = { data: { logs: [], total_logs: 0 } };
const defaultCommunityList = [{ id: 'comm-1', name: 'Community One' }];

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UploadsLogs', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);
		mockGetCommunityListAPI.mockResolvedValue(defaultCommunityList);
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders the Imports heading', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByText('Imports')).toBeInTheDocument();
		});

		it('renders the status filter select', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('status-select')).toBeInTheDocument();
		});

		it('renders the source filter select', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('source-select')).toBeInTheDocument();
		});

		it('renders the pagination component', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('pagination')).toBeInTheDocument();
		});
	});

	// ─── API calls on mount ────────────────────────────────────────────────────
	describe('API calls on mount', () => {
		it('calls getUploadsDataLogsAPI on mount', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));
		});

		it('calls getCommunityListAPI on mount', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetCommunityListAPI).toHaveBeenCalledTimes(1));
		});

		it('calls getCommunityListAPI with statusFilter=all', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				expect(mockGetCommunityListAPI).toHaveBeenCalledWith({ statusFilter: 'all' });
			});
		});

		it('calls setCommunityList after fetching communities', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				expect(mockSetCommunityList).toHaveBeenCalledWith(defaultCommunityList);
			});
		});

		it('calls getUploadsDataLogsAPI with page and limit', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 0, limit: 10 }),
				);
			});
		});

		it('filters out "all" values from the API payload', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				const payload = mockGetUploadsDataLogsAPI.mock.calls[0][0];
				expect(payload).not.toHaveProperty('source');
				expect(payload).not.toHaveProperty('status');
			});
		});

		it('includes from_date and to_date in the API call', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				const payload = mockGetUploadsDataLogsAPI.mock.calls[0][0];
				expect(payload).toHaveProperty('from_date');
				expect(payload).toHaveProperty('to_date');
			});
		});
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while loading when logs are empty', async () => {
			let resolveApi!: (val: any) => void;
			mockGetUploadsDataLogsAPI.mockReturnValue(
				new Promise((resolve) => {
					resolveApi = resolve;
				}),
			);

			render(<UploadsLogs />);

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveApi(defaultLogsResponse);
			});

			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('shows UploadsTable after data loads', async () => {
			render(<UploadsLogs />);
			await waitFor(() => {
				expect(screen.getByTestId('uploads-table')).toBeInTheDocument();
			});
		});

		it('clears community list before fetching', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetCommunityListAPI).toHaveBeenCalled());
			expect(mockSetCommunityList).toHaveBeenCalledWith([]);
		});
	});

	// ─── Error handling ────────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows notification on getUploadsDataLogsAPI error code 1003', async () => {
			mockGetUploadsDataLogsAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<UploadsLogs />);

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'No Data Found',
				);
			});
		});

		it('shows notification on getCommunityListAPI error code 1003', async () => {
			mockGetCommunityListAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<UploadsLogs />);

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalled();
			});
		});

		it('does not call setCommunityList when getCommunityListAPI fails', async () => {
			mockSetCommunityList.mockClear();
			mockGetCommunityListAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<UploadsLogs />);

			await waitFor(() => expect(mockGetCommunityListAPI).toHaveBeenCalled());
			// setCommunityList([]) called before API, but not called with data after rejection
			expect(mockSetCommunityList).toHaveBeenCalledTimes(1);
			expect(mockSetCommunityList).toHaveBeenCalledWith([]);
		});
	});

	// ─── Status filter ─────────────────────────────────────────────────────────
	describe('Status filter', () => {
		it('calls API with status when a non-"all" status is selected', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'completed' },
				});
			});

			await waitFor(() => {
				expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ status: 'completed' }),
				);
			});
		});

		it('resets page to 0 when status filter changes', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);
			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(2));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);
			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'failed' },
				});
			});

			await waitFor(() => {
				const lastCall =
					mockGetUploadsDataLogsAPI.mock.calls[
						mockGetUploadsDataLogsAPI.mock.calls.length - 1
					][0];
				expect(lastCall.page).toBe(0);
			});
		});
	});

	// ─── Source filter ─────────────────────────────────────────────────────────
	describe('Source filter', () => {
		it('calls API with source when a specific source is selected', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('source-select'), {
					target: { value: 'gdrive' },
				});
			});

			await waitFor(() => {
				expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ source: 'gdrive' }),
				);
			});
		});

		it('filters out source=all from the API payload', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('source-select'), {
					target: { value: 'all' },
				});
			});

			await waitFor(() => {
				const lastCall =
					mockGetUploadsDataLogsAPI.mock.calls[
						mockGetUploadsDataLogsAPI.mock.calls.length - 1
					][0];
				expect(lastCall).not.toHaveProperty('source');
			});
		});
	});

	// ─── Pagination ────────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('calls API with incremented page when next page is clicked', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => {
				expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 1 }),
				);
			});
		});

		it('updates perPage and resets page when change-per-page is clicked', async () => {
			render(<UploadsLogs />);
			await waitFor(() => expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetUploadsDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => {
				expect(mockGetUploadsDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ limit: 25, page: 0 }),
				);
			});
		});
	});
});
