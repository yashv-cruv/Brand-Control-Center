import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── dayjs mock ───────────────────────────────────────────────────────────────
vi.mock('dayjs', () => ({
	default: vi.fn(() => ({
		format: vi.fn(() => 'Jan 01, 2024, 10:00 AM'),
	})),
}));

// ─── validateAvatar mock ──────────────────────────────────────────────────────
vi.mock('@common/function/validation/validateAvatar', () => ({
	validateAvatar: vi.fn(() => 'https://avatar.url/test.jpg'),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({ brand: { name: 'Test Brand' } })),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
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

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ inButton }: { inButton?: boolean; isSmall?: boolean }) => (
		<span data-testid={inButton ? 'spinner-btn' : 'spinner'} />
	),
}));

vi.mock('@components/Avatar', () => ({
	default: ({ src }: { src: string; color?: string; size?: number; border?: number }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: { icon: string; size?: string }) => <span data-testid={`icon-${icon}`} />,
}));

// ─── GenericModal mock (capture callbacks) ────────────────────────────────────
let capturedOnClose: (() => void) | null = null;
let capturedOnProceed: (() => Promise<void>) | null = null;

vi.mock('@components/GenericModal', () => ({
	default: ({
		isOpen,
		onClose,
		onProceed,
	}: {
		isOpen: boolean;
		config: any;
		isLoading?: boolean;
		onClose: () => void;
		onProceed?: () => Promise<void>;
	}) => {
		capturedOnClose = onClose;
		capturedOnProceed = onProceed ?? null;
		return isOpen ? (
			<div data-testid='generic-modal'>
				<button data-testid='modal-close' onClick={onClose}>
					Close
				</button>
				<button data-testid='modal-proceed' onClick={onProceed}>
					Proceed
				</button>
			</div>
		) : null;
	},
}));

vi.mock('@common/data/modalConfigs', () => ({
	modalConfigs: {
		deleteUserRequest: { id: 'delete', title: 'Delete', message: 'Confirm?', buttons: [] },
	},
}));

// ─── TableCells mock ──────────────────────────────────────────────────────────
vi.mock('../TableCells', () => ({
	RenderBadge: ({ type }: { type: number }) => (
		<span data-testid='render-badge' data-type={type} />
	),
	RequestDisplayCell: ({
		requestedBy,
	}: {
		requestType: number;
		requestedBy: string;
		brand: any;
		community: any;
		group: any;
	}) => <span data-testid='request-display' data-requested-by={requestedBy} />,
}));

// ─── useSortableData mock ─────────────────────────────────────────────────────
const mockRequestSort = vi.fn();

vi.mock('../../../../../hooks/useSortableData', () => ({
	default: vi.fn((data: any[]) => ({
		items: data ?? [],
		requestSort: mockRequestSort,
		sortConfig: { key: null, direction: 'asc' },
	})),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import UserRequestsQueuedTable from '../QueueDataTable';
import { validateAvatar } from '@common/function/validation/validateAvatar';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const checkboxColumn = { key: 'select', label: '', isSort: false, style: {}, checkbox: true };
const dateColumn = { key: 'created_at', label: 'Date', isSort: false, style: {} };
const sortableColumn = { key: 'created_at', label: 'Sort Date', isSort: true, style: {} };
const defaultColumns = [checkboxColumn, dateColumn];

const mockItem = {
	id: 'req-1',
	type: 1,
	status: 1,
	created_at: '2024-01-01T10:00:00Z',
	user_details: {
		uuid: 'user-uuid-1',
		nickname: 'user1',
		name: 'User One',
		email: 'user1@example.com',
		profile_image: 'https://example.com/profile.jpg',
		is_avatar: false,
	},
	brand: {
		_id: 'brand-1',
		brand_seq_id: 1,
		name: 'Test Brand',
		logo: 'https://example.com/logo.jpg',
		master_user_uuid: 'master-uuid',
		nickname: 'testbrand',
	},
	community: {
		uuid: 'community-uuid-1',
		handle: 'test-community',
		name: 'Test Community',
		type: 1,
		share_url: 'https://example.com/community',
	},
	group: {
		uuid: 'group-uuid-1',
		name: 'Test Group',
		share_url: 'https://example.com/group',
	},
};

const buildProps = (overrides = {}) => ({
	data: [mockItem] as any[],
	columns: defaultColumns,
	processUserRequestAction: vi.fn().mockResolvedValue('success'),
	selectedRows: [] as any[],
	onRowSelect: vi.fn(),
	noOfData: 1,
	requestType: 1,
	setPaginationConfig: vi.fn(),
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UserRequestsQueuedTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnClose = null;
		capturedOnProceed = null;
		mockRequestSort.mockClear();
	});

	// ─── Table structure ──────────────────────────────────────────────────────
	describe('Table structure', () => {
		it('renders a table element', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByRole('table')).toBeInTheDocument();
		});

		it('renders one column header per column in the columns prop', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getAllByRole('columnheader')).toHaveLength(defaultColumns.length);
		});

		it('renders a checkbox in the header for checkbox columns', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			const headerCheckboxes = screen
				.getAllByRole('checkbox')
				.filter((el) => el.closest('th'));
			expect(headerCheckboxes.length).toBeGreaterThan(0);
		});

		it('renders the label text for non-checkbox columns', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByText('Date')).toBeInTheDocument();
		});

		it('GenericModal is closed on initial render', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows "No data found" when noOfData is 0', () => {
			render(<UserRequestsQueuedTable {...buildProps({ noOfData: 0 })} />);
			expect(screen.getByText('No data found')).toBeInTheDocument();
		});

		it('shows "No data found" when data array is empty', () => {
			render(<UserRequestsQueuedTable {...buildProps({ data: [], noOfData: 0 })} />);
			expect(screen.getByText('No data found')).toBeInTheDocument();
		});

		it('does not render row data when noOfData is 0', () => {
			render(<UserRequestsQueuedTable {...buildProps({ noOfData: 0 })} />);
			expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
			expect(screen.queryByTestId('render-badge')).not.toBeInTheDocument();
		});
	});

	// ─── Row rendering ────────────────────────────────────────────────────────
	describe('Row rendering', () => {
		it('does not show "No data found" when data has items', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.queryByText('No data found')).not.toBeInTheDocument();
		});

		it('renders formatted date from dayjs for each row', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByText('Jan 01, 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('renders "-" when created_at is absent', () => {
			const itemNoDate = { ...mockItem, created_at: '' } as any;
			render(<UserRequestsQueuedTable {...buildProps({ data: [itemNoDate] })} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});

		it('renders Avatar with the validateAvatar return value as src', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			const avatar = screen.getAllByTestId('avatar')[0];
			expect(avatar).toHaveAttribute('src', 'https://avatar.url/test.jpg');
		});

		it('calls validateAvatar with is_avatar and profile_image', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(validateAvatar).toHaveBeenCalledWith(false, 'https://example.com/profile.jpg');
		});

		it('renders RenderBadge with the correct type for each row', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			const badge = screen.getByTestId('render-badge');
			expect(badge.dataset.type).toBe('1');
		});

		it('renders RequestDisplayCell for each row', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByTestId('request-display')).toBeInTheDocument();
		});

		it('passes email as requestedBy when email is present', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByTestId('request-display').dataset.requestedBy).toBe(
				'user1@example.com',
			);
		});

		it('passes @nickname as requestedBy when email is absent', () => {
			const itemNoEmail = {
				...mockItem,
				user_details: { ...mockItem.user_details, email: '' },
			} as any;
			render(<UserRequestsQueuedTable {...buildProps({ data: [itemNoEmail] })} />);
			expect(screen.getByTestId('request-display').dataset.requestedBy).toBe('@user1');
		});

		it('renders one row per data item', () => {
			const data = [mockItem, { ...mockItem, id: 'req-2' }] as any[];
			render(<UserRequestsQueuedTable {...buildProps({ data, noOfData: 2 })} />);
			expect(screen.getAllByTestId('render-badge')).toHaveLength(2);
		});
	});

	// ─── Row selection checkboxes ─────────────────────────────────────────────
	describe('Row selection checkboxes', () => {
		it('row checkbox is unchecked when row is not in selectedRows', () => {
			render(<UserRequestsQueuedTable {...buildProps({ selectedRows: [] })} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).not.toBeChecked();
		});

		it('row checkbox is checked when row id is in selectedRows (requestType=1)', () => {
			render(<UserRequestsQueuedTable {...buildProps({ selectedRows: [mockItem] })} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).toBeChecked();
		});

		it('row checkbox is checked when community+user uuid matches (requestType=2)', () => {
			render(
				<UserRequestsQueuedTable
					{...buildProps({ requestType: 2, selectedRows: [mockItem] })}
				/>,
			);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).toBeChecked();
		});

		it('row checkbox is checked when group+user uuid matches (requestType=3)', () => {
			render(
				<UserRequestsQueuedTable
					{...buildProps({ requestType: 3, selectedRows: [mockItem] })}
				/>,
			);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).toBeChecked();
		});

		it('clicking unchecked row checkbox adds item to selection', async () => {
			const onRowSelect = vi.fn();
			render(<UserRequestsQueuedTable {...buildProps({ onRowSelect, selectedRows: [] })} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			await userEvent.click(rowCheckboxes[0]);
			expect(onRowSelect).toHaveBeenCalled();
		});

		it('clicking checked row checkbox removes item from selection', async () => {
			const onRowSelect = vi.fn();
			render(
				<UserRequestsQueuedTable
					{...buildProps({ onRowSelect, selectedRows: [mockItem] })}
				/>,
			);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			await userEvent.click(rowCheckboxes[0]);
			expect(onRowSelect).toHaveBeenCalledWith([]);
		});
	});

	// ─── Select-all checkbox ──────────────────────────────────────────────────
	describe('Select-all checkbox', () => {
		it('select-all is unchecked when no rows are selected', () => {
			render(<UserRequestsQueuedTable {...buildProps({ selectedRows: [] })} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'));
			expect(headerCheckbox).not.toBeChecked();
		});

		it('select-all is checked when all rows are selected', () => {
			render(<UserRequestsQueuedTable {...buildProps({ selectedRows: [mockItem] })} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'));
			expect(headerCheckbox).toBeChecked();
		});

		it('clicking select-all when nothing is selected calls onRowSelect with all data', async () => {
			const onRowSelect = vi.fn();
			render(<UserRequestsQueuedTable {...buildProps({ onRowSelect, selectedRows: [] })} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			await userEvent.click(headerCheckbox);
			expect(onRowSelect).toHaveBeenCalledWith([mockItem]);
		});

		it('clicking select-all when all are selected calls onRowSelect with empty array', async () => {
			const onRowSelect = vi.fn();
			render(
				<UserRequestsQueuedTable
					{...buildProps({ onRowSelect, selectedRows: [mockItem] })}
				/>,
			);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			await userEvent.click(headerCheckbox);
			expect(onRowSelect).toHaveBeenCalledWith([]);
		});
	});

	// ─── Creator vs non-creator view ──────────────────────────────────────────
	describe('Creator vs non-creator view', () => {
		it('does NOT render brand column when requestType=1 (isCreator=true)', () => {
			render(<UserRequestsQueuedTable {...buildProps({ requestType: 1 })} />);
			expect(screen.queryByText('Test Brand')).not.toBeInTheDocument();
		});

		it('renders brand name when requestType=2 (isCreator=false)', () => {
			render(<UserRequestsQueuedTable {...buildProps({ requestType: 2 })} />);
			expect(screen.getByText('Test Brand')).toBeInTheDocument();
		});

		it('renders brand nickname when requestType=3', () => {
			render(<UserRequestsQueuedTable {...buildProps({ requestType: 3 })} />);
			expect(screen.getByText('testbrand')).toBeInTheDocument();
		});
	});

	// ─── Approve functionality ────────────────────────────────────────────────
	describe('Approve functionality', () => {
		it('Approve button is present for each data row', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByTestId('icon-Check')).toBeInTheDocument();
		});

		it('clicking Approve calls processUserRequestAction with the row and isApproved=true', async () => {
			const processUserRequestAction = vi.fn().mockResolvedValue('success');
			render(<UserRequestsQueuedTable {...buildProps({ processUserRequestAction })} />);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;
			await act(async () => {
				await userEvent.click(approveBtn);
			});
			expect(processUserRequestAction).toHaveBeenCalledWith([mockItem], true);
		});

		it('shows spinner-btn inside Approve button while approval is in progress', async () => {
			let resolveFn!: () => void;
			const slowApprove = vi.fn(
				() =>
					new Promise<string>((resolve) => {
						resolveFn = () => resolve('success');
					}),
			);
			render(
				<UserRequestsQueuedTable
					{...buildProps({ processUserRequestAction: slowApprove })}
				/>,
			);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;

			act(() => {
				userEvent.click(approveBtn);
			});

			await waitFor(() => {
				expect(screen.getByTestId('spinner-btn')).toBeInTheDocument();
			});

			act(() => resolveFn());
			await waitFor(() => {
				expect(screen.queryByTestId('spinner-btn')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Reject / GenericModal ────────────────────────────────────────────────
	describe('Reject / GenericModal', () => {
		it('Reject button is present for each data row', () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			expect(screen.getByTestId('icon-Delete')).toBeInTheDocument();
		});

		it('clicking Reject opens GenericModal', async () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			const rejectBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(rejectBtn);
			expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
		});

		it('GenericModal onClose resets the modal to closed state', async () => {
			render(<UserRequestsQueuedTable {...buildProps()} />);
			const rejectBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(rejectBtn);
			expect(screen.getByTestId('generic-modal')).toBeInTheDocument();

			await act(async () => {
				capturedOnClose!();
			});

			expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
		});

		it('GenericModal onProceed calls processUserRequestAction with the item', async () => {
			const processUserRequestAction = vi.fn().mockResolvedValue('success');
			render(<UserRequestsQueuedTable {...buildProps({ processUserRequestAction })} />);
			const rejectBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(rejectBtn);

			await act(async () => {
				await capturedOnProceed!();
			});

			expect(processUserRequestAction).toHaveBeenCalledWith([mockItem]);
		});

		it('GenericModal closes automatically after processUserRequestAction returns "success"', async () => {
			const processUserRequestAction = vi.fn().mockResolvedValue('success');
			render(<UserRequestsQueuedTable {...buildProps({ processUserRequestAction })} />);
			const rejectBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(rejectBtn);

			await act(async () => {
				await capturedOnProceed!();
			});

			expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
		});

		it('GenericModal stays open when processUserRequestAction returns "failed"', async () => {
			const processUserRequestAction = vi.fn().mockResolvedValue('failed');
			render(<UserRequestsQueuedTable {...buildProps({ processUserRequestAction })} />);
			const rejectBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(rejectBtn);

			await act(async () => {
				await capturedOnProceed!();
			});

			expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
		});
	});

	// ─── Sortable columns ─────────────────────────────────────────────────────
	describe('Sortable columns', () => {
		it('clicking a sortable column calls requestSort with the column key', async () => {
			render(<UserRequestsQueuedTable {...buildProps({ columns: [sortableColumn] })} />);
			await userEvent.click(screen.getByText('Sort Date'));
			expect(mockRequestSort).toHaveBeenCalledWith('created_at');
		});

		it('clicking a sortable column calls setPaginationConfig with sort params', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<UserRequestsQueuedTable
					{...buildProps({ columns: [sortableColumn], setPaginationConfig })}
				/>,
			);
			await userEvent.click(screen.getByText('Sort Date'));
			expect(setPaginationConfig).toHaveBeenCalled();
		});

		it('clicking a non-sortable column does NOT call requestSort', async () => {
			render(<UserRequestsQueuedTable {...buildProps({ columns: [dateColumn] })} />);
			await userEvent.click(screen.getByText('Date'));
			expect(mockRequestSort).not.toHaveBeenCalled();
		});

		it('clicking a non-sortable column does NOT call setPaginationConfig', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<UserRequestsQueuedTable
					{...buildProps({ columns: [dateColumn], setPaginationConfig })}
				/>,
			);
			await userEvent.click(screen.getByText('Date'));
			expect(setPaginationConfig).not.toHaveBeenCalled();
		});
	});
});
