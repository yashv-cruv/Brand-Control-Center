import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import ManageCommunities from '../ManageCommunities';
import { DEFAULT_CONFIG } from '../constants';

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	getCommunitiesAPI: vi.fn(),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetCommunities = vi.fn();
const mockSetNoOfCommunities = vi.fn();
const mockSetPinCommunities = vi.fn();

let mockCommunities: any[] = [];
let mockNoOfCommunities = 0;
let mockPinCommunities: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		communities: mockCommunities,
		noOfCommunities: mockNoOfCommunities,
		pinCommunities: mockPinCommunities,
		setCommunities: mockSetCommunities,
		setNoOfCommunities: mockSetNoOfCommunities,
		setPinCommunities: mockSetPinCommunities,
	})),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: vi.fn() }),
}));

vi.mock('@common/function/assignCommunityPositions', () => ({
	__esModule: true,
	assignCommunityPositions: vi.fn((list: any[]) =>
		list.map((item: any) => ({ ...item, position: item.position ?? null })),
	),
}));

vi.mock('@common/function/filterText', () => ({
	__esModule: true,
	getFilterButtonText: vi.fn(() => 'Filter'),
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
const mockOpenModal = vi.fn();

vi.mock('@context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: () => ({ openModal: mockOpenModal }),
}));

// ─── Helpers mock (bypass debounce) ──────────────────────────────────────────
vi.mock('@helpers/helpers', () => ({
	__esModule: true,
	debounce: (fn: (...args: unknown[]) => unknown) => fn,
	isoToLocalDateString: (date: string) => date,
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({
		children,
		className,
		stretch,
	}: {
		children: React.ReactNode;
		className?: string;
		stretch?: boolean;
	}) => <div data-testid='card'>{children}</div>,
	CardActions: ({ children }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='card-actions'>{children}</div>
	),
	CardBody: ({
		children,
		isScrollable,
		className,
	}: {
		children: React.ReactNode;
		isScrollable?: boolean;
		className?: string;
	}) => <div data-testid='card-body'>{children}</div>,
	CardHeader: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='card-header'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		className?: string;
		isLight?: boolean;
		type?: string;
	}) => (
		<button
			data-testid={`button-${children?.toString().trim().replace(/\s+/g, '-').toLowerCase() ?? icon}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode; style?: React.CSSProperties }) => (
		<div>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color }: { color?: string }) => <div data-testid='spinner' />,
}));

vi.mock('@components/forms/SearchInput', () => ({
	__esModule: true,
	default: ({
		onChange,
		value,
		placeholder,
		id,
	}: {
		onChange: (val: string) => void;
		value: string;
		placeholder?: string;
		id?: string;
	}) => (
		<input
			data-testid='search-input'
			value={value}
			placeholder={placeholder}
			onChange={(e) => onChange(e.target.value)}
		/>
	),
}));

vi.mock('@components/PaginationButtons', () => ({
	__esModule: true,
	default: ({
		data,
		currentPage,
		perPage,
		setCurrentPage,
		setPerPage,
	}: {
		data: number;
		label?: string;
		currentPage: number;
		perPage: number;
		setCurrentPage: (page: number) => void;
		setPerPage: (limit: number) => void;
	}) => (
		<div data-testid='pagination-buttons'>
			<span data-testid='pagination-total'>{data}</span>
			<span data-testid='pagination-current'>{currentPage}</span>
			<button data-testid='pagination-next' onClick={() => setCurrentPage(currentPage + 1)}>
				Next
			</button>
		</div>
	),
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	__esModule: true,
	default: ({
		title,
		subTitle,
		action,
	}: {
		iconName?: string;
		title: string;
		subTitle: string;
		action?: { label: string; props: any };
	}) => (
		<div data-testid='empty-state'>
			<span data-testid='empty-state-title'>{title}</span>
			<span data-testid='empty-state-subtitle'>{subTitle}</span>
			{action && (
				<button
					data-testid='empty-state-action'
					disabled={action.props.isDisable}
					onClick={action.props.onClick}>
					{action.label}
				</button>
			)}
		</div>
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results-state' /> : null,
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({
		children,
		setIsOpen,
		isOpen,
	}: {
		children: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
		isOpen?: boolean;
	}) => <div data-testid='dropdown'>{children}</div>,
	DropdownToggle: ({ children }: { children: React.ReactNode; hasIcon?: boolean }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({
		children,
	}: {
		children: React.ReactNode;
		size?: string;
		className?: string;
		isAlignmentEnd?: boolean;
		isCloseAfterLeave?: boolean;
	}) => <div data-testid='dropdown-menu'>{children}</div>,
}));

vi.mock('@common/partial/Manage/ManageSectionFilter', () => ({
	__esModule: true,
	default: ({
		filters,
		setFilters,
		setIsFilterOpen,
	}: {
		openedFrom?: string;
		filters: any;
		setFilters: (f: any) => void;
		setIsFilterOpen: (v: boolean) => void;
	}) => (
		<div data-testid='manage-section-filter'>
			<button
				data-testid='apply-filter'
				onClick={() => setFilters({ brands: [], communities: [], groups: [], owners: [] })}>
				Apply Filter
			</button>
		</div>
	),
}));

vi.mock('@common/partial/CustomDatePicker', () => ({
	__esModule: true,
	default: ({
		onDateRangeChange,
		placeholder,
	}: {
		initialStartDate?: Date;
		initialEndDate?: Date;
		onDateRangeChange?: (start: any, end: any) => void;
		placeholder?: string;
	}) => (
		<div data-testid='custom-date-picker'>
			<button
				data-testid='apply-date-range'
				onClick={() => onDateRangeChange?.(new Date('2024-01-01'), new Date('2024-12-31'))}>
				Apply Date
			</button>
		</div>
	),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedReorderIsOpen = false;
let capturedReorderOnSuccess: (() => void) | null = null;

vi.mock('@common/partial/Manage/Communities/ReorderCommunities', () => ({
	__esModule: true,
	default: ({
		isOpenModal,
		setIsOpenModal,
		onSuccess,
	}: {
		isOpenModal: boolean;
		setIsOpenModal: (v: boolean) => void;
		onSuccess: () => void;
	}) => {
		capturedReorderIsOpen = isOpenModal;
		capturedReorderOnSuccess = onSuccess;
		return isOpenModal ? (
			<div data-testid='reorder-modal'>
				<button data-testid='reorder-close' onClick={() => setIsOpenModal(false)}>
					Close Reorder
				</button>
				<button data-testid='reorder-success' onClick={onSuccess}>
					Save Reorder
				</button>
			</div>
		) : null;
	},
}));

vi.mock('@common/partial/Manage/Communities/CommunitiesTable', () => ({
	__esModule: true,
	default: ({
		paginationConfig,
		setPaginationConfig,
		onResponse,
	}: {
		paginationConfig: any;
		setPaginationConfig: (c: any) => void;
		onResponse: () => void;
	}) => (
		<div data-testid='communities-table'>
			<span data-testid='table-page'>{paginationConfig.pageNo}</span>
			<button data-testid='table-on-response' onClick={onResponse}>
				Trigger Response
			</button>
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';

const mockGetCommunitiesAPI = getCommunitiesAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeApiResponse = (overrides: Partial<any> = {}) => ({
	code: 200,
	data: {
		communities: [],
		no_of_data: 0,
		...overrides,
	},
});

const makeCommunity = (overrides: Partial<any> = {}): any => ({
	community_id: 'com-1',
	name: 'Test Community',
	handle: 'test-community',
	position: null,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ManageCommunities', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedReorderIsOpen = false;
		capturedReorderOnSuccess = null;
		mockHasPermission.mockReturnValue(true);
		mockCommunities = [];
		mockNoOfCommunities = 0;
		mockPinCommunities = [];
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while API call is pending', () => {
			mockGetCommunitiesAPI.mockReturnValue(new Promise(() => {}));

			render(<ManageCommunities queryState={DEFAULT_CONFIG} />);

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after API resolves', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});

		it('shows card header while loading even with no communities', () => {
			mockGetCommunitiesAPI.mockReturnValue(new Promise(() => {}));

			render(<ManageCommunities queryState={DEFAULT_CONFIG} />);

			expect(screen.getByTestId('card-header')).toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when no communities and no search after load', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});

		it('shows correct title in EmptyState', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('empty-state-title').textContent).toBe(
					'There are no communities!',
				);
			});
		});

		it('does not show CommunitiesTable in empty state', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('communities-table')).not.toBeInTheDocument();
			});
		});

		it('does not show card header in empty state after load (no search, no communities)', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('card-header')).not.toBeInTheDocument();
			});
		});

		it('New Community action in EmptyState opens modal', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => screen.getByTestId('empty-state-action'));

			fireEvent.click(screen.getByTestId('empty-state-action'));
			expect(mockOpenModal).toHaveBeenCalledWith('community');
		});

		it('New Community action in EmptyState is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'communities' && action === 'create') return false;
				return true;
			});
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('empty-state-action')).toBeDisabled();
			});
		});
	});

	// ─── With communities ─────────────────────────────────────────────────────
	describe('With communities', () => {
		beforeEach(() => {
			mockCommunities = [makeCommunity()];
			mockNoOfCommunities = 1;
		});

		it('shows CommunitiesTable when communities exist in store', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('communities-table')).toBeInTheDocument();
			});
		});

		it('does not show EmptyState when communities exist', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
			});
		});

		it('shows card header when communities exist', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('card-header')).toBeInTheDocument();
			});
		});

		it('shows pagination buttons when communities exist', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('passes noOfCommunities as total count to PaginationButtons', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('pagination-total').textContent).toBe('1');
			});
		});
	});

	// ─── No results state ─────────────────────────────────────────────────────
	describe('No results state', () => {
		it('shows NoResultsState when search has no results', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());
			mockCommunities = [];
			mockNoOfCommunities = 0;

			await act(async () => {
				render(
					<ManageCommunities
						queryState={{ ...DEFAULT_CONFIG, queryString: 'nonexistent' }}
					/>,
				);
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results-state')).toBeInTheDocument();
			});
		});

		it('does not show NoResultsState when search is empty', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('no-results-state')).not.toBeInTheDocument();
			});
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getCommunitiesAPI on mount', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			expect(mockGetCommunitiesAPI).toHaveBeenCalledTimes(1);
		});

		it('includes page_no and limit in the API payload', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(
					<ManageCommunities queryState={{ ...DEFAULT_CONFIG, pageNo: 2, limit: 20 }} />,
				);
			});

			expect(mockGetCommunitiesAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 2, limit: 20 }),
			);
		});

		it('includes query_string in the API payload when queryString is set', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(
					<ManageCommunities
						queryState={{ ...DEFAULT_CONFIG, queryString: 'search term' }}
					/>,
				);
			});

			expect(mockGetCommunitiesAPI).toHaveBeenCalledWith(
				expect.objectContaining({ query_string: 'search term' }),
			);
		});

		it('calls setCommunities after successful API response', async () => {
			const communities = [makeCommunity()];
			mockGetCommunitiesAPI.mockResolvedValue(
				makeApiResponse({ communities, no_of_data: 1 }),
			);

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(mockSetCommunities).toHaveBeenCalled();
			});
		});

		it('calls setNoOfCommunities with count after successful API response', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(
				makeApiResponse({ communities: [], no_of_data: 5 }),
			);

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(mockSetNoOfCommunities).toHaveBeenCalledWith(5);
			});
		});

		it('resets communities to empty on API error', async () => {
			mockGetCommunitiesAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(mockSetCommunities).toHaveBeenCalledWith([]);
				expect(mockSetNoOfCommunities).toHaveBeenCalledWith(0);
				expect(mockSetPinCommunities).toHaveBeenCalledWith([]);
			});
		});
	});

	// ─── Reorder functionality ────────────────────────────────────────────────
	describe('Reorder functionality', () => {
		beforeEach(() => {
			mockCommunities = [makeCommunity()];
			mockNoOfCommunities = 1;
		});

		it('shows Reorder button when communities exist', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-reorder')).toBeInTheDocument();
			});
		});

		it('Reorder button is enabled when communities exist and has edit permission', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-reorder')).not.toBeDisabled();
			});
		});

		it('Reorder button is disabled without edit permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'communities' && action === 'edit') return false;
				return true;
			});
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-reorder')).toBeDisabled();
			});
		});

		it('opens ReorderCommunities modal when Reorder button is clicked', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => screen.getByTestId('button-reorder'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-reorder'));
			});

			expect(screen.getByTestId('reorder-modal')).toBeInTheDocument();
		});

		it('closes ReorderCommunities modal when close is called', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => screen.getByTestId('button-reorder'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-reorder'));
			});

			expect(screen.getByTestId('reorder-modal')).toBeInTheDocument();

			await act(async () => {
				fireEvent.click(screen.getByTestId('reorder-close'));
			});

			expect(screen.queryByTestId('reorder-modal')).not.toBeInTheDocument();
		});
	});

	// ─── New Community button ─────────────────────────────────────────────────
	describe('New Community button', () => {
		beforeEach(() => {
			mockCommunities = [makeCommunity()];
			mockNoOfCommunities = 1;
		});

		it('shows New Community button when header is visible', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-new-community')).toBeInTheDocument();
			});
		});

		it('New Community button is enabled with create permission', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-new-community')).not.toBeDisabled();
			});
		});

		it('New Community button is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'communities' && action === 'create') return false;
				return true;
			});
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-new-community')).toBeDisabled();
			});
		});

		it('calls openModal("community") when New Community is clicked', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => screen.getByTestId('button-new-community'));

			fireEvent.click(screen.getByTestId('button-new-community'));

			expect(mockOpenModal).toHaveBeenCalledWith('community');
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search input', () => {
		beforeEach(() => {
			mockCommunities = [makeCommunity()];
			mockNoOfCommunities = 1;
		});

		it('shows search input when header is visible', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('search-input')).toBeInTheDocument();
			});
		});

		it('populates search input from queryState.queryString', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(
					<ManageCommunities
						queryState={{ ...DEFAULT_CONFIG, queryString: 'initial search' }}
					/>,
				);
			});

			await waitFor(() => {
				const input = screen.getByTestId('search-input') as HTMLInputElement;
				expect(input.value).toBe('initial search');
			});
		});
	});

	// ─── Pagination ───────────────────────────────────────────────────────────
	describe('Pagination', () => {
		it('does not show pagination when noOfCommunities is 0', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('pagination-buttons')).not.toBeInTheDocument();
			});
		});

		it('shows pagination when noOfCommunities > 0', async () => {
			mockNoOfCommunities = 10;
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={DEFAULT_CONFIG} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('pagination-buttons')).toBeInTheDocument();
			});
		});

		it('passes current page from queryState to CommunitiesTable', async () => {
			mockCommunities = [makeCommunity()];
			mockNoOfCommunities = 1;
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<ManageCommunities queryState={{ ...DEFAULT_CONFIG, pageNo: 3 }} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('table-page').textContent).toBe('3');
			});
		});
	});
});
