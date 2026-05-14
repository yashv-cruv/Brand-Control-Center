import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import ClipItLogs from '../ClipItLogs';

// ─── API mock ─────────────────────────────────────────────────────────────────
const mockGetClipItDataLogsAPI = vi.fn();
vi.mock('@lib/api/engageEngine', () => ({
	__esModule: true,
	getClipItDataLogsAPI: (...args: any[]) => mockGetClipItDataLogsAPI(...args),
}));

// ─── showNotification mock ────────────────────────────────────────────────────
const mockShowNotification = vi.fn();
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: (...args: any[]) => mockShowNotification(...args),
}));

// ─── ClipItTable mock ─────────────────────────────────────────────────────────
vi.mock('../ClipItTable', () => ({
	__esModule: true,
	default: ({ taskLogs }: { taskLogs: any[] }) => (
		<div data-testid='clipit-table' data-count={taskLogs?.length ?? 0} />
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
	DateRangePicker: ({ onChange }: { onChange?: (ranges: any) => void }) => (
		<div data-testid='date-range-picker' />
	),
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

// ─── Default API response ─────────────────────────────────────────────────────
const defaultApiResponse = { data: { logs: [], total_logs: 0 } };

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ClipItLogs', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders the Imports heading', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByText('Imports')).toBeInTheDocument();
		});

		it('renders the status filter select', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('status-select')).toBeInTheDocument();
		});

		it('renders the source filter select', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('source-select')).toBeInTheDocument();
		});

		it('renders the pagination component', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('pagination')).toBeInTheDocument();
		});
	});

	// ─── API call on mount ─────────────────────────────────────────────────────
	describe('API call on mount', () => {
		it('calls getClipItDataLogsAPI on mount', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));
		});

		it('calls API with page and limit', async () => {
			render(<ClipItLogs />);
			await waitFor(() => {
				expect(mockGetClipItDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 0, limit: 10 }),
				);
			});
		});

		it('filters out "all" values from the API payload', async () => {
			render(<ClipItLogs />);
			await waitFor(() => {
				const payload = mockGetClipItDataLogsAPI.mock.calls[0][0];
				expect(payload).not.toHaveProperty('source');
				expect(payload).not.toHaveProperty('status');
			});
		});

		it('includes from_date and to_date in the API call', async () => {
			render(<ClipItLogs />);
			await waitFor(() => {
				const payload = mockGetClipItDataLogsAPI.mock.calls[0][0];
				expect(payload).toHaveProperty('from_date');
				expect(payload).toHaveProperty('to_date');
			});
		});
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while loading when logs are empty', async () => {
			let resolveApi!: (val: any) => void;
			mockGetClipItDataLogsAPI.mockReturnValue(
				new Promise((resolve) => {
					resolveApi = resolve;
				}),
			);

			render(<ClipItLogs />);

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveApi(defaultApiResponse);
			});

			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('shows ClipItTable after data loads', async () => {
			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);
			render(<ClipItLogs />);
			await waitFor(() => {
				expect(screen.getByTestId('clipit-table')).toBeInTheDocument();
			});
		});
	});

	// ─── Error handling ────────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows notification on error code 1003', async () => {
			mockGetClipItDataLogsAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<ClipItLogs />);

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'No Data Found',
				);
			});
		});

		it('does not show notification for other error codes', async () => {
			mockGetClipItDataLogsAPI.mockRejectedValue({
				response: { data: { code: '500' } },
			});

			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalled());
			expect(mockShowNotification).not.toHaveBeenCalled();
		});
	});

	// ─── Status filter ─────────────────────────────────────────────────────────
	describe('Status filter', () => {
		it('calls API with status when a non-"all" status is selected', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'completed' },
				});
			});

			await waitFor(() => {
				expect(mockGetClipItDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ status: 'completed' }),
				);
			});
		});

		it('resets page to 0 when status filter changes', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			// Navigate to page 2 first
			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);
			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(2));

			// Now change status filter
			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);
			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'failed' },
				});
			});

			await waitFor(() => {
				const lastCall =
					mockGetClipItDataLogsAPI.mock.calls[
						mockGetClipItDataLogsAPI.mock.calls.length - 1
					][0];
				expect(lastCall.page).toBe(0);
			});
		});
	});

	// ─── Source filter ─────────────────────────────────────────────────────────
	describe('Source filter', () => {
		it('calls API with source when a non-"all" source is selected', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('source-select'), {
					target: { value: 'local' },
				});
			});

			await waitFor(() => {
				expect(mockGetClipItDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ source: 'local' }),
				);
			});
		});

		it('filters out source=all from API payload', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('source-select'), {
					target: { value: 'all' },
				});
			});

			await waitFor(() => {
				const lastCall =
					mockGetClipItDataLogsAPI.mock.calls[
						mockGetClipItDataLogsAPI.mock.calls.length - 1
					][0];
				expect(lastCall).not.toHaveProperty('source');
			});
		});
	});

	// ─── Pagination ────────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('calls API with incremented page when next page is clicked', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => {
				expect(mockGetClipItDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 1 }),
				);
			});
		});

		it('updates perPage when change-per-page is clicked', async () => {
			render(<ClipItLogs />);
			await waitFor(() => expect(mockGetClipItDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetClipItDataLogsAPI.mockResolvedValue(defaultApiResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => {
				expect(mockGetClipItDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ limit: 25, page: 0 }),
				);
			});
		});
	});
});
