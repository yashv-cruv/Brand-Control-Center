import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';

import FiltersSection from '../FiltersSection';

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: (e: React.MouseEvent) => void;
		className?: string;
		href?: any;
		shallow?: boolean;
	}) => (
		<a onClick={onClick} className={className}>
			{children}
		</a>
	),
}));

// ─── react-use mock ───────────────────────────────────────────────────────────
vi.mock('react-use', () => ({
	useDebounce: vi.fn(),
}));

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon?: string; className?: string }) => (
		<span data-testid={`icon-${icon}`} />
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		icon?: string;
		color?: string;
		isLight?: boolean;
		type?: string;
		style?: React.CSSProperties;
	}) => (
		<button onClick={onClick} data-icon={icon ?? ''}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode; title?: string; className?: string }) => (
		<div>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	DropdownToggle: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	DropdownMenu: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

// ─── Search / Date / Select / ManageFilter mocks ──────────────────────────────
vi.mock('@components/forms/SearchInput', () => ({
	__esModule: true,
	default: ({
		onChange,
		value,
		placeholder,
		id,
	}: {
		onChange?: (v: string) => void;
		value?: string;
		placeholder?: string;
		id?: string;
	}) => (
		<input
			data-testid='search-input'
			id={id}
			placeholder={placeholder}
			value={value ?? ''}
			onChange={(e) => onChange?.(e.target.value)}
		/>
	),
}));

vi.mock('@common/partial/CustomDatePicker', () => ({
	__esModule: true,
	default: ({
		onDateRangeChange,
	}: {
		onDateRangeChange?: (start: Date, end: Date) => void;
		initialStartDate?: Date;
		initialEndDate?: Date;
		placeholder?: string;
	}) => (
		<button
			data-testid='date-picker'
			onClick={() => onDateRangeChange?.(new Date('2024-01-01'), new Date('2024-01-31'))}>
			Date Range
		</button>
	),
}));

vi.mock('@components/CustomSelect', () => ({
	__esModule: true,
	default: ({
		onChange,
		value,
		options,
	}: {
		onChange?: (v: string) => void;
		value?: string;
		options?: { value: string; label: string }[];
		placeholder?: string;
		borderRadius?: string;
		showSelected?: boolean;
		height?: string;
	}) => (
		<select
			data-testid='sort-select'
			value={value ?? ''}
			onChange={(e) => onChange?.(e.target.value)}>
			{options?.map((opt) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	),
}));

vi.mock('@common/partial/Manage/ManageSectionFilter', () => ({
	__esModule: true,
	default: ({
		onChange,
	}: {
		onChange?: (v: Record<string, any>) => void;
		filters?: any;
		setFilters?: any;
		setIsFilterOpen?: any;
		openedFrom?: string;
	}) => (
		<button
			data-testid='manage-filter'
			onClick={() => onChange?.({ modules: [{ module_id: 'social_import' }] })}>
			Apply Filter
		</button>
	),
}));

vi.mock('@common/function/filterText', () => ({
	__esModule: true,
	getFilterButtonText: vi.fn(() => 'Filter'),
}));

// ─── Brand router / menu mocks ────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: (path: string) => path,
}));

vi.mock('../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		curate: {
			subMenu: {
				importVideo: { path: '/curate/import-video' },
			},
		},
	},
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(),
}));

// ─── Context/Activity mock ────────────────────────────────────────────────────
vi.mock('../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

import { useCurateActivity } from '../../Context/Activity';
import { useRudderEvents } from '@providers/useRudderAnalytics';

const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockUseRudderEvents = useRudderEvents as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockSetFilterConfig = vi.fn();
const mockSetFetchingCommunityDetails = vi.fn();
const mockTrack = vi.fn();
const mockPush = vi.fn(() => Promise.resolve(true));
const mockOnViewChange = vi.fn();
const mockOnChangeConfig = vi.fn();
const mockOnSortBy = vi.fn();

const makeDefaultContext = (overrides: Record<string, any> = {}) => ({
	filterConfig: {
		communityId: null,
		page: 0,
		limit: 1000,
		importSource: null,
		appFilter: 'all',
		statusFilter: 'pending',
		fromDate: undefined,
		toDate: undefined,
		keyword: '',
		task_id: '',
	},
	setFilterConfig: mockSetFilterConfig,
	setFetchingCommunityDetails: mockSetFetchingCommunityDetails,
	...overrides,
});

const defaultProps = {
	viewType: 'list' as const,
	sourcePage: 'import-video' as const,
	onViewChange: mockOnViewChange,
	onChangeConfig: mockOnChangeConfig,
	onSortBy: mockOnSortBy,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('FiltersSection', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivity.mockReturnValue(makeDefaultContext());
		mockUseRudderEvents.mockReturnValue({ track: mockTrack });
		vi.mocked(useRouter).mockReturnValue({
			pathname: '/curate',
			query: {},
			push: mockPush,
			replace: vi.fn(),
			route: '/',
			asPath: '/',
			isReady: true,
			isFallback: false,
			isLocaleDomain: false,
			isPreview: false,
			events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
			back: vi.fn(),
			reload: vi.fn(),
			prefetch: vi.fn(),
			beforePopState: vi.fn(),
		} as any);
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders community view icon (Groups icon)', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByTestId('icon-Groups')).toBeInTheDocument();
		});

		it('renders task view icon (List icon)', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByTestId('icon-List')).toBeInTheDocument();
		});

		it('renders search input', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});

		it('renders date picker', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByTestId('date-picker')).toBeInTheDocument();
		});

		it('renders filter button', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByTestId('manage-filter')).toBeInTheDocument();
		});

		it('renders Sort By section for import-video sourcePage', () => {
			render(<FiltersSection {...defaultProps} sourcePage='import-video' />);
			expect(screen.getByText('Sort by')).toBeInTheDocument();
			expect(screen.getByTestId('sort-select')).toBeInTheDocument();
		});

		it('does not render Sort By section for activity sourcePage', () => {
			render(<FiltersSection {...defaultProps} sourcePage='activity' />);
			expect(screen.queryByText('Sort by')).not.toBeInTheDocument();
			expect(screen.queryByTestId('sort-select')).not.toBeInTheDocument();
		});

		it('renders New Post button for activity sourcePage', () => {
			render(<FiltersSection {...defaultProps} sourcePage='activity' />);
			expect(screen.getByText('New Post')).toBeInTheDocument();
		});

		it('does not render New Post button for import-video sourcePage', () => {
			render(<FiltersSection {...defaultProps} sourcePage='import-video' />);
			expect(screen.queryByText('New Post')).not.toBeInTheDocument();
		});

		it('search input has placeholder "Search by keyword"', () => {
			render(<FiltersSection {...defaultProps} />);
			expect(screen.getByPlaceholderText('Search by keyword')).toBeInTheDocument();
		});

		it('Sort By select has all five status options', () => {
			render(<FiltersSection {...defaultProps} sourcePage='import-video' />);
			expect(screen.getByRole('option', { name: 'Awaiting to post' })).toBeInTheDocument();
			expect(screen.getByRole('option', { name: 'Processing' })).toBeInTheDocument();
			expect(screen.getByRole('option', { name: 'Scheduled to post' })).toBeInTheDocument();
			expect(screen.getByRole('option', { name: 'Approved' })).toBeInTheDocument();
			expect(screen.getByRole('option', { name: 'Rejected' })).toBeInTheDocument();
		});
	});

	// ─── View toggle ──────────────────────────────────────────────────────────
	describe('View toggle (community view / task view links)', () => {
		it('list view link has "active" class when viewType is "list"', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			const groupsIcon = screen.getByTestId('icon-Groups');
			expect(groupsIcon.closest('a')).toHaveClass('active');
		});

		it('grid view link has "active" class when viewType is "grid"', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			const listIcon = screen.getByTestId('icon-List');
			expect(listIcon.closest('a')).toHaveClass('active');
		});

		it('list view link does not have "active" class when viewType is "grid"', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			const groupsIcon = screen.getByTestId('icon-Groups');
			expect(groupsIcon.closest('a')).not.toHaveClass('active');
		});

		it('grid view link does not have "active" class when viewType is "list"', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			const listIcon = screen.getByTestId('icon-List');
			expect(listIcon.closest('a')).not.toHaveClass('active');
		});

		it('clicking community view link calls onViewChange with "list"', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			const groupsIcon = screen.getByTestId('icon-Groups');
			fireEvent.click(groupsIcon.closest('a')!);
			expect(mockOnViewChange).toHaveBeenCalledWith('list');
		});

		it('clicking task view link calls onViewChange with "grid"', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			const listIcon = screen.getByTestId('icon-List');
			fireEvent.click(listIcon.closest('a')!);
			expect(mockOnViewChange).toHaveBeenCalledWith('grid');
		});

		it('clicking community view link calls router.push with view=list', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			const groupsIcon = screen.getByTestId('icon-Groups');
			fireEvent.click(groupsIcon.closest('a')!);
			expect(mockPush).toHaveBeenCalledWith(
				expect.objectContaining({
					query: expect.objectContaining({ view: 'list' }),
				}),
				undefined,
				expect.anything(),
			);
		});

		it('clicking task view link calls router.push with view=grid', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			const listIcon = screen.getByTestId('icon-List');
			fireEvent.click(listIcon.closest('a')!);
			expect(mockPush).toHaveBeenCalledWith(
				expect.objectContaining({
					query: expect.objectContaining({ view: 'grid' }),
				}),
				undefined,
				expect.anything(),
			);
		});

		it('clicking community view tracks CommunityViewClicked event', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			const groupsIcon = screen.getByTestId('icon-Groups');
			fireEvent.click(groupsIcon.closest('a')!);
			expect(mockTrack).toHaveBeenCalledWith(
				'CommunityViewClicked',
				expect.objectContaining({ screen_name: 'Activity' }),
			);
		});

		it('clicking task view tracks TaskViewClicked event', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			const listIcon = screen.getByTestId('icon-List');
			fireEvent.click(listIcon.closest('a')!);
			expect(mockTrack).toHaveBeenCalledWith(
				'TaskViewClicked',
				expect.objectContaining({ screen_name: 'Activity' }),
			);
		});
	});

	// ─── Sort By (import-video sourcePage) ────────────────────────────────────
	describe('Sort By in list view', () => {
		it('calls setFilterConfig when sort option changes', () => {
			render(<FiltersSection {...defaultProps} viewType='list' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'approved' },
			});
			expect(mockSetFilterConfig).toHaveBeenCalled();
		});

		it('setFilterConfig updater produces the selected statusFilter', () => {
			render(<FiltersSection {...defaultProps} viewType='list' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'approved' },
			});
			const updater = mockSetFilterConfig.mock.calls[0][0];
			const result = updater({ statusFilter: 'pending' });
			expect(result.statusFilter).toBe('approved');
		});

		it('calls onSortBy with the selected status in list view', () => {
			render(<FiltersSection {...defaultProps} viewType='list' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'rejected' },
			});
			expect(mockOnSortBy).toHaveBeenCalledWith('rejected');
		});

		it('calls router.push with the new status in list view', () => {
			render(<FiltersSection {...defaultProps} viewType='list' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'scheduled' },
			});
			expect(mockPush).toHaveBeenCalledWith(
				expect.objectContaining({
					query: expect.objectContaining({ status: 'scheduled' }),
				}),
				undefined,
			);
		});

		it('does NOT call onSortBy in grid view', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'approved' },
			});
			expect(mockOnSortBy).not.toHaveBeenCalled();
		});

		it('does NOT call router.push for sort change in grid view', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' sourcePage='import-video' />);
			fireEvent.change(screen.getByTestId('sort-select'), {
				target: { value: 'approved' },
			});
			expect(mockPush).not.toHaveBeenCalled();
		});
	});

	// ─── Date range filter ────────────────────────────────────────────────────
	describe('Date range filter', () => {
		it('calls setFilterConfig with fromDate and toDate when date range changes', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			fireEvent.click(screen.getByTestId('date-picker'));
			expect(mockSetFilterConfig).toHaveBeenCalledWith(
				expect.objectContaining({
					fromDate: new Date('2024-01-01'),
					toDate: new Date('2024-01-31'),
				}),
			);
		});

		it('calls onChangeConfig with updated dates in list view', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			fireEvent.click(screen.getByTestId('date-picker'));
			expect(mockOnChangeConfig).toHaveBeenCalledWith(
				expect.objectContaining({
					fromDate: new Date('2024-01-01'),
					toDate: new Date('2024-01-31'),
				}),
			);
		});

		it('does NOT call onChangeConfig for date change in grid view', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			fireEvent.click(screen.getByTestId('date-picker'));
			expect(mockOnChangeConfig).not.toHaveBeenCalled();
		});
	});

	// ─── ManageSectionFilter (module filter) ──────────────────────────────────
	describe('ManageSectionFilter module filter', () => {
		it('calls setFilterConfig with importSource from selected modules', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			fireEvent.click(screen.getByTestId('manage-filter'));
			expect(mockSetFilterConfig).toHaveBeenCalledWith(
				expect.objectContaining({ importSource: ['social_import'] }),
			);
		});

		it('calls onChangeConfig with updated importSource in list view', () => {
			render(<FiltersSection {...defaultProps} viewType='list' />);
			fireEvent.click(screen.getByTestId('manage-filter'));
			expect(mockOnChangeConfig).toHaveBeenCalledWith(
				expect.objectContaining({ importSource: ['social_import'] }),
			);
		});

		it('does NOT call onChangeConfig for filter change in grid view', () => {
			render(<FiltersSection {...defaultProps} viewType='grid' />);
			fireEvent.click(screen.getByTestId('manage-filter'));
			expect(mockOnChangeConfig).not.toHaveBeenCalled();
		});
	});

	// ─── New Post button (activity sourcePage) ────────────────────────────────
	describe('New Post button navigation', () => {
		it('navigates to import-video path when New Post is clicked', async () => {
			render(<FiltersSection {...defaultProps} sourcePage='activity' />);
			await act(async () => {
				fireEvent.click(screen.getByText('New Post'));
			});
			expect(mockPush).toHaveBeenCalledWith('/curate/import-video');
		});
	});

	// ─── URL query param initialisation ──────────────────────────────────────
	describe('URL query param initialisation', () => {
		it('sets filterConfig keyword from router.query.name on mount', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { name: 'my search' },
				push: mockPush,
				isReady: true,
			} as any);

			render(<FiltersSection {...defaultProps} viewType='list' />);

			await waitFor(() => {
				expect(mockSetFilterConfig).toHaveBeenCalledWith(
					expect.objectContaining({ keyword: 'my search' }),
				);
			});
		});

		it('only sets search display term (not filterConfig) when taskId is also present', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { name: 'task name', taskId: 'task-123' },
				push: mockPush,
				isReady: true,
			} as any);

			render(<FiltersSection {...defaultProps} viewType='list' />);

			await waitFor(() => {
				expect(screen.getByTestId('search-input')).toHaveValue('task name');
			});
			expect(mockSetFilterConfig).not.toHaveBeenCalled();
		});

		it('does not update filter config when router is not ready', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { name: 'some search' },
				push: mockPush,
				isReady: false,
			} as any);

			render(<FiltersSection {...defaultProps} viewType='list' />);

			await waitFor(() => {
				expect(mockSetFilterConfig).not.toHaveBeenCalled();
			});
		});
	});
});
