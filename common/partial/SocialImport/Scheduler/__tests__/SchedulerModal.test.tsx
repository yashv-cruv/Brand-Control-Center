import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import SchedulerModal from '../SchedulerModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => ({
	__esModule: true,
	default: ({ children, isOpen }: { children?: React.ReactNode; isOpen?: boolean }) =>
		isOpen ? <div data-testid='offcanvas'>{children}</div> : null,
	OffCanvasHeader: ({
		children,
		setOpen,
	}: {
		children?: React.ReactNode;
		setOpen?: () => void;
	}) => (
		<div data-testid='offcanvas-header'>
			<button data-testid='offcanvas-close-btn' onClick={setOpen} />
			{children}
		</div>
	),
	OffCanvasTitle: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='offcanvas-title'>{children}</div>
	),
	OffCanvasBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='offcanvas-body'>{children}</div>
	),
}));

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onClose,
		onProceed,
		config,
	}: {
		isOpen?: boolean;
		onClose?: () => void;
		onProceed?: (...args: any[]) => void;
		config?: { name?: string };
	}) =>
		isOpen ? (
			<div data-testid='generic-modal' data-config={config?.name}>
				<button data-testid='modal-close-btn' onClick={onClose}>
					Close
				</button>
				<button data-testid='modal-proceed-btn' onClick={() => onProceed?.()}>
					Proceed
				</button>
			</div>
		) : null,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/data/timeUtils', () => ({
	__esModule: true,
	getCurrentTimeZoneOption: vi.fn(() => ({ value: 'UTC', label: 'UTC' })),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		clearScheduler: { name: 'clearScheduler' },
		postingChanges: { name: 'postingChanges' },
		deleteScheduler: { name: 'deleteScheduler' },
	},
}));

vi.mock('@lib/api/scheduler', () => ({
	__esModule: true,
	deleteSchedulerAPI: vi.fn(() => Promise.resolve({ code: 200 })),
	getSchedulerAPI: vi.fn(() => Promise.resolve({ code: 200, data: {} })),
	postSchedulerAPI: vi.fn(() => Promise.resolve({ code: 201, data: { scheduler_id: 'new1' } })),
	updateSchedulerAPI: vi.fn(() => Promise.resolve({ code: 200, data: { scheduler_id: 'u1' } })),
}));

vi.mock('@providers/store', () => {
	const mockState = { brand: { brand_id: 'brand1' }, user: { email: 'test@test.com' } };
	const mockFn: any = vi.fn((selector: any) => {
		if (typeof selector === 'function') return selector(mockState);
		return mockState;
	});
	mockFn.getState = vi.fn(() => mockState);
	return { __esModule: true, useOptionsStore: mockFn };
});

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(() => ({ track: vi.fn() })),
}));

vi.mock('../SchedulerCard', () => ({
	__esModule: true,
	default: ({
		title,
		onEdit,
		onDelete,
	}: {
		title?: string;
		onEdit?: () => void;
		onDelete?: () => void;
	}) => (
		<div data-testid='scheduler-card'>
			<span data-testid='card-title'>{title}</span>
			<button data-testid='card-edit-btn' onClick={onEdit}>
				Edit
			</button>
			<button data-testid='card-delete-btn' onClick={onDelete}>
				Delete
			</button>
		</div>
	),
}));

vi.mock('../SchedulerHeader', () => ({
	__esModule: true,
	default: ({ onAddScheduler }: { onAddScheduler?: () => void }) => (
		<div data-testid='scheduler-header'>
			<button data-testid='add-scheduler-btn' onClick={onAddScheduler}>
				Add Scheduler
			</button>
		</div>
	),
}));

vi.mock('../SchedulerHandleSelector', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-handle-selector' />,
}));

vi.mock('../SchedulerUrlDropdown', () => ({
	__esModule: true,
	default: ({ setUrlType }: { setUrlType?: (t: any) => void }) => (
		<div data-testid='scheduler-url-dropdown'>
			<button data-testid='select-rss-btn' onClick={() => setUrlType?.('rss')}>
				RSS
			</button>
		</div>
	),
}));

vi.mock('../SchedulerFormSection', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-form-section' />,
}));

vi.mock('../SchedulerNameField', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-name-field' />,
}));

vi.mock('../RssFeedField', () => ({
	__esModule: true,
	default: () => <div data-testid='rss-feed-form' />,
}));

vi.mock('../SchedulerStatusToggle', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-status-toggle' />,
}));

vi.mock('../toastMsg', () => ({
	__esModule: true,
	default: {
		schedulerActions: {
			create: { failed: 'Create failed' },
			edit: { failed: 'Edit failed' },
			delete: { failed: 'Delete failed' },
		},
	},
}));

vi.mock('../functions', () => ({
	__esModule: true,
	capitalize: vi.fn((s: string) => s),
	formatCommunityGroupLabel: vi.fn(() => ''),
	mapSocialItemsToHandlesByBrand: vi.fn(() => ({})),
	mergeHandlesByBrand: vi.fn((a: any) => a),
	buildBrandSocialPayload: vi.fn(() => []),
	formatTimeTo12Hour: vi.fn((t: string) => t),
	mapPostingFrequency: vi.fn((f: string) => f),
	parseTimeFrom12Hour: vi.fn((t: string) => t ?? ''),
	mapPostingFrequencyEdit: vi.fn((f: string) => f),
	getUploadSource: vi.fn(() => 'rss'),
	getSourceLabel: vi.fn(() => 'rss'),
}));

vi.mock('../../QueryParameter', () => ({
	__esModule: true,
	default: () => <div data-testid='query-parameter' />,
	initialQueryParamsValues: { is_query_available: false, query_params: {} },
}));

vi.mock('../../Authorisation', () => ({
	__esModule: true,
	default: () => <div data-testid='authorisation' />,
	initialAuthorisationValues: { is_authorisation_available: false, authorization: '' },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockCommunitySelection = {
	communities: [],
	selectedCommunityIds: [],
	setSelectedCommunityIds: vi.fn(),
	selectedGroupIds: [],
	setSelectedGroupIds: vi.fn(),
	communityGroupMapping: [],
	setSelectedCommunityGroups: vi.fn(),
	noOfCommunities: 0,
	onCommunitySearch: vi.fn(),
	loadNextPage: vi.fn(),
	isInitialLoading: false,
	isSearching: false,
	loadingMore: false,
	resetSelection: vi.fn(),
};

const defaultProps = {
	isOpen: true,
	setIsOpen: vi.fn(),
	communitySelection: mockCommunitySelection,
	communityGroupMaps: [],
	onResponse: vi.fn(),
	onCloseModal: vi.fn(),
	onUpdate: vi.fn(),
	importSource: 'social_import' as const,
	checkedParents: [],
	socialsData: [] as any,
	allBrands: [],
	schedulerList: [],
};

const mockSchedulerItem = {
	id: 's1',
	title: 'Test Scheduler',
	source: 'social_import',
	status: 'active',
	frequency: { frequency_type: 'daily', time_to_run: '11:00 AM' },
	posting: { posting_type: 'draft' },
	no_of_communities: 1,
	no_of_groups: 1,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('OffCanvas visibility', () => {
		it('renders the OffCanvas when isOpen is true', () => {
			render(<SchedulerModal {...defaultProps} isOpen={true} />);
			expect(screen.getByTestId('offcanvas')).toBeInTheDocument();
		});

		it('does not render the OffCanvas when isOpen is false', () => {
			render(<SchedulerModal {...defaultProps} isOpen={false} />);
			expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
		});
	});

	describe('Title and header', () => {
		it('shows "Scheduler" as the drawer title', () => {
			render(<SchedulerModal {...defaultProps} />);
			expect(screen.getByText('Scheduler')).toBeInTheDocument();
		});

		it('renders SchedulerHeader', () => {
			render(<SchedulerModal {...defaultProps} />);
			expect(screen.getByTestId('scheduler-header')).toBeInTheDocument();
		});
	});

	describe('Scheduler list (SchedulerCard)', () => {
		it('renders a SchedulerCard for each item in schedulerList', () => {
			render(
				<SchedulerModal
					{...defaultProps}
					checkedParents={[]}
					schedulerList={[
						mockSchedulerItem,
						{ ...mockSchedulerItem, id: 's2', title: 'Second' },
					]}
				/>,
			);
			expect(screen.getAllByTestId('scheduler-card')).toHaveLength(2);
		});

		it('renders card title for each scheduler', () => {
			render(
				<SchedulerModal
					{...defaultProps}
					checkedParents={[]}
					schedulerList={[mockSchedulerItem]}
				/>,
			);
			expect(screen.getByTestId('card-title')).toHaveTextContent('Test Scheduler');
		});

		it('does not render SchedulerCard when checkedParents is non-empty', () => {
			render(
				<SchedulerModal
					{...defaultProps}
					checkedParents={[{ value: 'h1' }]}
					schedulerList={[mockSchedulerItem]}
				/>,
			);
			expect(screen.queryByTestId('scheduler-card')).not.toBeInTheDocument();
		});
	});

	describe('Delete confirmation modal', () => {
		it('shows delete GenericModal when delete button is clicked on a card', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					checkedParents={[]}
					schedulerList={[mockSchedulerItem]}
				/>,
			);
			fireEvent.click(screen.getByTestId('card-delete-btn'));
			await waitFor(() => {
				expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
			});
		});

		it('closes delete GenericModal when close button is clicked', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					checkedParents={[]}
					schedulerList={[mockSchedulerItem]}
				/>,
			);
			fireEvent.click(screen.getByTestId('card-delete-btn'));
			await waitFor(() => expect(screen.getByTestId('generic-modal')).toBeInTheDocument());

			fireEvent.click(screen.getByTestId('modal-close-btn'));
			await waitFor(() => {
				expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
			});
		});
	});

	describe('social_import source', () => {
		it('renders SchedulerHandleSelector after initial scheduler is created', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					importSource='social_import'
					schedulerList={[]}
				/>,
			);
			await waitFor(() => {
				expect(screen.getByTestId('scheduler-handle-selector')).toBeInTheDocument();
			});
		});

		it('does not render SchedulerUrlDropdown for social_import', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					importSource='social_import'
					schedulerList={[]}
				/>,
			);
			await waitFor(() => {
				expect(screen.queryByTestId('scheduler-url-dropdown')).not.toBeInTheDocument();
			});
		});
	});

	describe('direct_import source', () => {
		it('renders SchedulerUrlDropdown after initial scheduler is created', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					importSource='direct_import'
					schedulerList={[]}
				/>,
			);
			await waitFor(() => {
				expect(screen.getByTestId('scheduler-url-dropdown')).toBeInTheDocument();
			});
		});

		it('does not render SchedulerHandleSelector for direct_import', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					importSource='direct_import'
					schedulerList={[]}
				/>,
			);
			await waitFor(() => {
				expect(screen.queryByTestId('scheduler-handle-selector')).not.toBeInTheDocument();
			});
		});
	});

	describe('Close interaction', () => {
		it('calls setIsOpen when the drawer close button is clicked', () => {
			const setIsOpen = vi.fn();
			render(<SchedulerModal {...defaultProps} setIsOpen={setIsOpen} />);
			fireEvent.click(screen.getByTestId('offcanvas-close-btn'));
			expect(setIsOpen).toHaveBeenCalled();
		});

		it('calls onCloseModal when the drawer close button is clicked', () => {
			const onCloseModal = vi.fn();
			render(<SchedulerModal {...defaultProps} onCloseModal={onCloseModal} />);
			fireEvent.click(screen.getByTestId('offcanvas-close-btn'));
			expect(onCloseModal).toHaveBeenCalled();
		});
	});

	describe('Pre-filled URL (direct_import)', () => {
		it('renders RssFeedForm when initialUrlValue is provided', async () => {
			render(
				<SchedulerModal
					{...defaultProps}
					importSource='direct_import'
					schedulerList={[]}
					selectedSource='rss'
					initialUrlValue='https://example.com/feed.rss'
				/>,
			);
			await waitFor(() => {
				expect(screen.getByTestId('rss-feed-form')).toBeInTheDocument();
			});
		});
	});
});
