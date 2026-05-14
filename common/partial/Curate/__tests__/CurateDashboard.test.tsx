import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';

import CurateDashboard from '../Activity/CurateDashboard';

// ─── Bootstrap Card mock ──────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	CardBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-body'>{children}</div>
	),
	CardHeader: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-header'>{children}</div>
	),
}));

// ─── FiltersSection mock ──────────────────────────────────────────────────────
// Exposes trigger buttons so tests can invoke the parent-level callbacks.
vi.mock('../ImportVideos/FiltersSection', () => ({
	__esModule: true,
	default: ({ onSortBy, onViewChange, onChangeConfig, viewType, sourcePage }: any) => (
		<div data-testid='filters-section' data-view-type={viewType} data-source-page={sourcePage}>
			<button data-testid='btn-sort-approved' onClick={() => onSortBy?.('approved')} />
			<button data-testid='btn-sort-rejected' onClick={() => onSortBy?.('rejected')} />
			<button data-testid='btn-view-grid' onClick={() => onViewChange?.('grid')} />
			<button data-testid='btn-view-list' onClick={() => onViewChange?.('list')} />
			<button
				data-testid='btn-change-config'
				onClick={() => onChangeConfig?.({ communityId: 'test-comm' })}
			/>
		</div>
	),
}));

// ─── GridView / ListView mocks ────────────────────────────────────────────────
vi.mock('../ImportVideos/GridView', () => ({
	__esModule: true,
	default: () => <div data-testid='grid-view' />,
}));

vi.mock('../ImportVideos/ListView', () => ({
	__esModule: true,
	default: ({ isFetching }: { isFetching?: boolean }) => (
		<div data-testid='list-view' data-fetching={String(isFetching)} />
	),
}));

// ─── Context/Activity mock ────────────────────────────────────────────────────
vi.mock('../Context/Activity', () => ({
	__esModule: true,
	DEFAULT_FILTER_CONFIG: {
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
	useCurateActivity: vi.fn(),
}));

// ─── Context providers mock ───────────────────────────────────────────────────
vi.mock('../Context', () => ({
	__esModule: true,
	CurateActivityTimelineProvider: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='timeline-provider'>{children}</div>
	),
	CuratePostProvider: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='post-provider'>{children}</div>
	),
}));

// ─── handleQueryParam mock ────────────────────────────────────────────────────
vi.mock('@common/function/handleQueryParam', () => ({
	__esModule: true,
	updateQueryParams: vi.fn(),
}));

import { useCurateActivity } from '../Context/Activity';
import { updateQueryParams } from '@common/function/handleQueryParam';

const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockUpdateQueryParams = updateQueryParams as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockSetCommunityDetails = vi.fn();
const mockSetFilterConfig = vi.fn();
const mockSetFetchingCommunityDetails = vi.fn();
const mockSetSelectedVideos = vi.fn();
const mockUpdateCommunitiesList = vi.fn();
const mockUpdateCommunityDetails = vi.fn();
const mockRefetchDashboardData = vi.fn();
const mockPush = vi.fn(() => Promise.resolve(true));

const makeDefaultContext = (overrides: Record<string, any> = {}) => ({
	setCommunityDetails: mockSetCommunityDetails,
	setFilterConfig: mockSetFilterConfig,
	setFetchingCommunityDetails: mockSetFetchingCommunityDetails,
	setSelectedVideos: mockSetSelectedVideos,
	updateCommunitiesList: mockUpdateCommunitiesList,
	updateCommunityDetails: mockUpdateCommunityDetails,
	...overrides,
});

const defaultProps = {
	sourcePage: 'activity' as const,
	defaultView: 'list',
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CurateDashboard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivity.mockReturnValue(makeDefaultContext());
		mockUpdateCommunitiesList.mockResolvedValue([]);
		mockUpdateCommunityDetails.mockResolvedValue(undefined);
		mockRefetchDashboardData.mockResolvedValue(undefined);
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
		it('renders the CardHeader container', () => {
			render(<CurateDashboard {...defaultProps} />);
			expect(screen.getByTestId('card-header')).toBeInTheDocument();
		});

		it('renders the CardBody container', () => {
			render(<CurateDashboard {...defaultProps} />);
			expect(screen.getByTestId('card-body')).toBeInTheDocument();
		});

		it('renders the FiltersSection inside CardHeader', () => {
			render(<CurateDashboard {...defaultProps} />);
			expect(screen.getByTestId('filters-section')).toBeInTheDocument();
		});

		it('wraps content in CurateActivityTimelineProvider', () => {
			render(<CurateDashboard {...defaultProps} />);
			expect(screen.getByTestId('timeline-provider')).toBeInTheDocument();
		});

		it('wraps content in CuratePostProvider', () => {
			render(<CurateDashboard {...defaultProps} />);
			expect(screen.getByTestId('post-provider')).toBeInTheDocument();
		});

		it('passes sourcePage prop to FiltersSection', () => {
			render(<CurateDashboard {...defaultProps} sourcePage='import-video' />);
			expect(screen.getByTestId('filters-section')).toHaveAttribute(
				'data-source-page',
				'import-video',
			);
		});

		it('passes viewType to FiltersSection', () => {
			render(<CurateDashboard {...defaultProps} defaultView='grid' />);
			expect(screen.getByTestId('filters-section')).toHaveAttribute('data-view-type', 'grid');
		});
	});

	// ─── View type rendering ───────────────────────────────────────────────────
	describe('View type rendering', () => {
		it('renders ListView when defaultView is list', () => {
			render(<CurateDashboard {...defaultProps} defaultView='list' />);
			expect(screen.getByTestId('list-view')).toBeInTheDocument();
			expect(screen.queryByTestId('grid-view')).not.toBeInTheDocument();
		});

		it('renders GridView when defaultView is grid', () => {
			render(<CurateDashboard {...defaultProps} defaultView='grid' />);
			expect(screen.getByTestId('grid-view')).toBeInTheDocument();
			expect(screen.queryByTestId('list-view')).not.toBeInTheDocument();
		});

		it('passes isFetching=false to ListView on initial render', () => {
			render(<CurateDashboard {...defaultProps} defaultView='list' />);
			expect(screen.getByTestId('list-view')).toHaveAttribute('data-fetching', 'false');
		});
	});

	// ─── URL query view sync ───────────────────────────────────────────────────
	describe('URL query view sync', () => {
		it('switches to GridView when router query view is grid', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { view: 'grid' },
				push: mockPush,
				isReady: true,
			} as any);

			render(<CurateDashboard {...defaultProps} defaultView='list' />);

			await waitFor(() => {
				expect(screen.getByTestId('grid-view')).toBeInTheDocument();
			});
		});

		it('resets selected videos when view changes via URL', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { view: 'grid' },
				push: mockPush,
				isReady: true,
			} as any);

			render(<CurateDashboard {...defaultProps} defaultView='list' />);

			await waitFor(() => {
				expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
			});
		});

		it('calls refetchDashboardData when router switches view to list', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { view: 'list' },
				push: mockPush,
				isReady: true,
			} as any);

			render(
				<CurateDashboard
					{...defaultProps}
					defaultView='grid'
					refetchDashboardData={mockRefetchDashboardData}
				/>,
			);

			await waitFor(() => {
				expect(mockRefetchDashboardData).toHaveBeenCalled();
			});
		});

		it('does not update view when router is not ready', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { view: 'grid' },
				push: mockPush,
				isReady: false,
			} as any);

			render(<CurateDashboard {...defaultProps} defaultView='list' />);

			await waitFor(() => {
				expect(screen.getByTestId('list-view')).toBeInTheDocument();
				expect(screen.queryByTestId('grid-view')).not.toBeInTheDocument();
			});
		});

		it('does not reset selection when query view matches current viewType', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { view: 'list' },
				push: mockPush,
				isReady: true,
			} as any);

			render(<CurateDashboard {...defaultProps} defaultView='list' />);

			await waitFor(() => {
				expect(mockSetSelectedVideos).not.toHaveBeenCalled();
			});
		});
	});

	// ─── onViewChange callback ─────────────────────────────────────────────────
	describe('onViewChange callback from FiltersSection', () => {
		it('calls updateQueryParams with the new view type', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-view-grid'));
			});
			expect(mockUpdateQueryParams).toHaveBeenCalledWith([{ key: 'view', value: 'grid' }]);
		});

		it('switches from list to grid view when onViewChange fires grid', async () => {
			render(<CurateDashboard {...defaultProps} defaultView='list' />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-view-grid'));
			});
			expect(screen.getByTestId('grid-view')).toBeInTheDocument();
			expect(screen.queryByTestId('list-view')).not.toBeInTheDocument();
		});

		it('resets selected videos on view change', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-view-grid'));
			});
			expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
		});

		it('calls refetchDashboardData when onViewChange fires list', async () => {
			render(
				<CurateDashboard
					{...defaultProps}
					defaultView='grid'
					refetchDashboardData={mockRefetchDashboardData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-view-list'));
			});
			await waitFor(() => {
				expect(mockRefetchDashboardData).toHaveBeenCalled();
			});
		});

		it('does not call refetchDashboardData when switching to grid', async () => {
			render(
				<CurateDashboard
					{...defaultProps}
					defaultView='list'
					refetchDashboardData={mockRefetchDashboardData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-view-grid'));
			});
			expect(mockRefetchDashboardData).not.toHaveBeenCalled();
		});
	});

	// ─── handleStatsChange (onSortBy) ─────────────────────────────────────────
	describe('handleStatsChange via onSortBy prop', () => {
		it('calls setFilterConfig with the new statusFilter', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockSetFilterConfig).toHaveBeenCalledWith(
					expect.objectContaining({ statusFilter: 'approved' }),
				);
			});
		});

		it('calls updateCommunitiesList with appFilter and statusFilter', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockUpdateCommunitiesList).toHaveBeenCalledWith(
					expect.objectContaining({ statusFilter: 'approved', appFilter: 'all' }),
				);
			});
		});

		it('calls setCommunityDetails(null) when no communities returned', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([]);
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockSetCommunityDetails).toHaveBeenCalledWith(null);
			});
		});

		it('calls setCommunityDetails(null) when first community has no id', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([{ name: 'No ID Community' }]);
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockSetCommunityDetails).toHaveBeenCalledWith(null);
			});
		});

		it('calls updateCommunityDetails when first community has an id', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([{ id: 'comm-1', name: 'Community One' }]);
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockUpdateCommunityDetails).toHaveBeenCalled();
			});
		});

		it('includes communityId in second setFilterConfig call when community found', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([{ id: 'comm-42', name: 'Comm 42' }]);
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockSetFilterConfig).toHaveBeenCalledWith(
					expect.objectContaining({ communityId: 'comm-42' }),
				);
			});
		});

		it('does not call updateCommunityDetails when communities list is empty', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([]);
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-approved'));
			});
			await waitFor(() => {
				expect(mockUpdateCommunitiesList).toHaveBeenCalled();
			});
			expect(mockUpdateCommunityDetails).not.toHaveBeenCalled();
		});

		it('resets fromDate and toDate in the filter config', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-sort-rejected'));
			});
			await waitFor(() => {
				expect(mockSetFilterConfig).toHaveBeenCalledWith(
					expect.objectContaining({ fromDate: undefined, toDate: undefined }),
				);
			});
		});
	});

	// ─── getCommunityDeails (onChangeConfig) ──────────────────────────────────
	describe('getCommunityDeails via onChangeConfig prop', () => {
		it('calls updateCommunityDetails with the provided filterConfig', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-change-config'));
			});
			await waitFor(() => {
				expect(mockUpdateCommunityDetails).toHaveBeenCalledWith(
					expect.objectContaining({ communityId: 'test-comm' }),
				);
			});
		});

		it('calls setFetchingCommunityDetails(false) after updating community details', async () => {
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-change-config'));
			});
			await waitFor(() => {
				expect(mockSetFetchingCommunityDetails).toHaveBeenCalledWith(false);
			});
		});

		it('calls setFetchingCommunityDetails(false) even when updateCommunityDetails throws', async () => {
			mockUpdateCommunityDetails.mockRejectedValue(new Error('fetch failed'));
			render(<CurateDashboard {...defaultProps} />);
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-change-config'));
			});
			await waitFor(() => {
				expect(mockSetFetchingCommunityDetails).toHaveBeenCalledWith(false);
			});
		});
	});

	// ─── kind prop ────────────────────────────────────────────────────────────
	describe('kind prop', () => {
		it('renders without error when kind is onBoard', () => {
			expect(() =>
				render(<CurateDashboard {...defaultProps} kind='onBoard' />),
			).not.toThrow();
		});

		it('renders without error when kind is not provided', () => {
			expect(() => render(<CurateDashboard {...defaultProps} />)).not.toThrow();
		});
	});
});
