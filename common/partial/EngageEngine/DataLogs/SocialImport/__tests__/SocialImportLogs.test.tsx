import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import SocialImportLogs from '../SocialImportLogs';

// ─── API mocks ────────────────────────────────────────────────────────────────
const mockGetDataLogsAPI = vi.fn();
const mockGetSIBrandsAndHandlesAPI = vi.fn();
vi.mock('@lib/api/engageEngine', () => ({
	__esModule: true,
	getDataLogsAPI: (...args: any[]) => mockGetDataLogsAPI(...args),
	getSIBrandsAndHandlesAPI: (...args: any[]) => mockGetSIBrandsAndHandlesAPI(...args),
}));

// ─── showNotification mock ────────────────────────────────────────────────────
const mockShowNotification = vi.fn();
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: (...args: any[]) => mockShowNotification(...args),
}));

// ─── SocialImportTable mock ───────────────────────────────────────────────────
vi.mock('../SocialImportTable', () => ({
	__esModule: true,
	default: ({ taskLogs }: { taskLogs: any[] }) => (
		<div data-testid='social-import-table' data-count={taskLogs?.length ?? 0} />
	),
}));

// ─── SocialImportFilter mock ──────────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/SocialImportFilter', () => ({
	__esModule: true,
	default: () => <div data-testid='social-import-filter' />,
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
const defaultBrandsHandlesResponse = { data: { brands: [], socials: [] } };

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SocialImportLogs', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);
		mockGetSIBrandsAndHandlesAPI.mockResolvedValue(defaultBrandsHandlesResponse);
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders the Imports heading', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByText('Imports')).toBeInTheDocument();
		});

		it('renders the status filter select', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('status-select')).toBeInTheDocument();
		});

		it('renders the filter button (SocialImportFilter)', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('social-import-filter')).toBeInTheDocument();
		});

		it('renders the pagination component', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalled());
			expect(screen.getByTestId('pagination')).toBeInTheDocument();
		});
	});

	// ─── API calls on mount ────────────────────────────────────────────────────
	describe('API calls on mount', () => {
		it('calls getDataLogsAPI on mount', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(1));
		});

		it('calls getDataLogsAPI with app=social_import', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => {
				expect(mockGetDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ app: 'social_import' }),
				);
			});
		});

		it('calls getSIBrandsAndHandlesAPI on mount', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetSIBrandsAndHandlesAPI).toHaveBeenCalledTimes(1));
		});

		it('calls getDataLogsAPI with page and limit', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => {
				expect(mockGetDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 0, limit: 10 }),
				);
			});
		});

		it('filters out "all" status from the API payload', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => {
				const payload = mockGetDataLogsAPI.mock.calls[0][0];
				expect(payload).not.toHaveProperty('status');
			});
		});

		it('includes from_date and to_date in the API call', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => {
				const payload = mockGetDataLogsAPI.mock.calls[0][0];
				expect(payload).toHaveProperty('from_date');
				expect(payload).toHaveProperty('to_date');
			});
		});
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while loading when logs are empty', async () => {
			let resolveApi!: (val: any) => void;
			mockGetDataLogsAPI.mockReturnValue(
				new Promise((resolve) => {
					resolveApi = resolve;
				}),
			);

			render(<SocialImportLogs />);

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveApi(defaultLogsResponse);
			});

			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('shows SocialImportTable after data loads', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => {
				expect(screen.getByTestId('social-import-table')).toBeInTheDocument();
			});
		});
	});

	// ─── Error handling ────────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows notification on getDataLogsAPI error code 1003', async () => {
			mockGetDataLogsAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<SocialImportLogs />);

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'No Data Found',
				);
			});
		});

		it('shows notification on getSIBrandsAndHandlesAPI error code 1003', async () => {
			mockGetSIBrandsAndHandlesAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(<SocialImportLogs />);

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalled();
			});
		});
	});

	// ─── Status filter ─────────────────────────────────────────────────────────
	describe('Status filter', () => {
		it('calls API with status when a non-"all" status is selected', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'completed' },
				});
			});

			await waitFor(() => {
				expect(mockGetDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ status: 'completed' }),
				);
			});
		});

		it('resets page to 0 when status filter changes', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(2));

			mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.change(screen.getByTestId('status-select'), {
					target: { value: 'failed' },
				});
			});

			await waitFor(() => {
				const lastCall =
					mockGetDataLogsAPI.mock.calls[mockGetDataLogsAPI.mock.calls.length - 1][0];
				expect(lastCall.page).toBe(0);
			});
		});
	});

	// ─── Pagination ────────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('calls API with incremented page when next page is clicked', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('next-page'));
			});

			await waitFor(() => {
				expect(mockGetDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page: 1 }),
				);
			});
		});

		it('updates perPage when change-per-page is clicked', async () => {
			render(<SocialImportLogs />);
			await waitFor(() => expect(mockGetDataLogsAPI).toHaveBeenCalledTimes(1));

			mockGetDataLogsAPI.mockResolvedValue(defaultLogsResponse);

			await act(async () => {
				fireEvent.click(screen.getByTestId('change-per-page'));
			});

			await waitFor(() => {
				expect(mockGetDataLogsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ limit: 25, page: 0 }),
				);
			});
		});
	});
});
