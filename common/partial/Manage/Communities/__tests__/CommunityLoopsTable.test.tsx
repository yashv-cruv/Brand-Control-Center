import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityLoopsTable from '../CommunityLoopsTable';

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	deleteLoopAPI: vi.fn(),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: vi.fn((_type: string, handle: string) => `https://example.com/${handle}`),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockPush = vi.fn();
const mockGeneratePath = vi.fn((path: string) => `/${path}`);

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		push: mockPush,
		generatePath: mockGeneratePath,
		query: {},
	}),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				groups: { path: 'manage/groups' },
			},
		},
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		color,
		tag,
		to,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		tag?: string;
		to?: string;
		className?: string;
		isLink?: boolean;
		isLight?: boolean;
		rounded?: number;
		i18nIsDynamicList?: boolean;
	}) => (
		<button
			data-testid={`button-${typeof children === 'string' ? children.trim() : (icon ?? 'default')}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({
		children,
		title,
	}: {
		children: React.ReactNode;
		title: string;
		placement?: string;
		className?: string;
	}) => <div data-tooltip={title}>{children}</div>,
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children: React.ReactNode; hasIcon?: boolean }) => (
		<div>{children}</div>
	),
	DropdownMenu: ({
		children,
	}: {
		children: React.ReactNode;
		size?: string;
		isAlignmentEnd?: boolean;
	}) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children, isDivider }: { children?: React.ReactNode; isDivider?: boolean }) =>
		isDivider ? <hr /> : <div>{children}</div>,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedDeleteOnProceed: ((id: any) => void) | null = null;
let capturedDeleteOnClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		items,
		isLoading,
		onClose,
		onProceed,
	}: {
		isOpen: boolean;
		config: any;
		items: any;
		isLoading: boolean;
		onClose: () => void;
		onProceed: (id: any) => void;
	}) => {
		capturedDeleteOnProceed = onProceed;
		capturedDeleteOnClose = onClose;
		return isOpen ? (
			<div data-testid='delete-modal'>
				<span data-testid='delete-item-name'>{items?.name}</span>
				<button data-testid='delete-confirm' onClick={() => onProceed(items?.id)}>
					Confirm
				</button>
				<button data-testid='delete-close' onClick={onClose}>
					Close
				</button>
				{isLoading && <span data-testid='delete-loading' />}
			</div>
		) : null;
	},
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteGroup: { title: 'Delete Group', message: 'Delete this group?' },
	},
}));

vi.mock('@common/partial/TableCellWithAvatar', () => ({
	__esModule: true,
	default: ({ title, subTitle }: { title?: string; subTitle?: string; [key: string]: any }) => (
		<div data-testid='table-cell'>{title && <span>{title}</span>}</div>
	),
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	__esModule: true,
	default: ({
		title,
		action,
	}: {
		iconName?: string;
		title: string;
		subTitle?: string;
		action?: { label: string; props: any };
	}) => (
		<div data-testid='empty-state'>
			<span>{title}</span>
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

vi.mock('@common/partial/GenericsComponents', () => ({
	__esModule: true,
	CommonGroupDeleteMessageComponent: ({ message }: { message: string }) => <span>{message}</span>,
}));

vi.mock('@common/partial/Manage/Loops/CreateGroupDrawer', () => ({
	__esModule: true,
	default: () => <div data-testid='create-group-drawer' />,
}));

vi.mock('@common/partial/Manage/Loops/GroupPinLimitReachedModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
		pinGoup,
		isLoading,
	}: {
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		pinGoup: () => Promise<void>;
		isLoading: boolean;
	}) =>
		isOpen ? (
			<div data-testid='pin-limit-modal'>
				<button data-testid='force-pin' onClick={pinGoup}>
					Force Pin
				</button>
				<button data-testid='pin-limit-close' onClick={() => setIsOpen(false)}>
					Close
				</button>
			</div>
		) : null,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteLoopAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';

const mockDeleteLoopAPI = deleteLoopAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeLoop = (overrides: Partial<any> = {}): any => ({
	chat_id: 'loop-1',
	position: null,
	share_url: 'https://example.com/loop-1',
	group: {
		group_name: 'Test Group',
		group_description: 'A test group',
		no_of_videos: 10,
		no_of_views: 100,
		no_of_subscribers: 20,
		no_of_members: 5,
		members: [
			{
				role: 1,
				username: 'leader',
				profile_image: 'http://example.com/leader.jpg',
				is_avatar: false,
			},
		],
	},
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityLoopsTable', () => {
	const defaultProps = {
		data: [],
		searchInputVal: '',
		deleteLoop: vi.fn(),
		pinOrUnpinLoop: vi.fn().mockResolvedValue(undefined),
		isPinLimitReached: false,
		isLoading: false,
		onOpenModal: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedDeleteOnProceed = null;
		capturedDeleteOnClose = null;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows EmptyState when data is empty and no search', () => {
			render(<CommunityLoopsTable {...defaultProps} />);
			expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			expect(screen.getByText('There are no groups!')).toBeInTheDocument();
		});

		it('does not show EmptyState when search is active but data is empty', () => {
			render(<CommunityLoopsTable {...defaultProps} searchInputVal='test' />);
			expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
		});

		it('shows NoResultsState when search active with empty data', () => {
			render(<CommunityLoopsTable {...defaultProps} searchInputVal='nonexistent' />);
			expect(screen.getByTestId('no-results-state')).toBeInTheDocument();
		});

		it('does not show NoResultsState when search is empty', () => {
			render(<CommunityLoopsTable {...defaultProps} />);
			expect(screen.queryByTestId('no-results-state')).not.toBeInTheDocument();
		});

		it('Create Group action button calls onOpenModal', () => {
			render(<CommunityLoopsTable {...defaultProps} />);
			fireEvent.click(screen.getByTestId('empty-state-action'));
			expect(defaultProps.onOpenModal).toHaveBeenCalled();
		});

		it('Create Group action is disabled without create permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'create') return false;
				return true;
			});
			render(<CommunityLoopsTable {...defaultProps} />);
			expect(screen.getByTestId('empty-state-action')).toBeDisabled();
		});
	});

	// ─── Table rendering ──────────────────────────────────────────────────────
	describe('Table rendering', () => {
		it('renders table when data has items', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.getByRole('table')).toBeInTheDocument();
		});

		it('renders column headers', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
			expect(screen.getByText('Created By')).toBeInTheDocument();
			expect(screen.getByText('Posts')).toBeInTheDocument();
			expect(screen.getByText('Views')).toBeInTheDocument();
			expect(screen.getByText('Subscribers')).toBeInTheDocument();
			expect(screen.getByText('Members')).toBeInTheDocument();
		});

		it('renders a row for each loop item', () => {
			const data = [
				makeLoop({ chat_id: 'loop-1' }),
				makeLoop({
					chat_id: 'loop-2',
					group: { ...makeLoop().group, group_name: 'Group 2' },
				}),
			];
			render(<CommunityLoopsTable {...defaultProps} data={data} />);
			const rows = screen.getAllByRole('row');
			expect(rows.length).toBe(3); // header + 2 data rows
		});

		it('renders group name in row', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.getByLabelText('Test Group')).toBeInTheDocument();
		});
	});

	// ─── Pin / Unpin ──────────────────────────────────────────────────────────
	describe('Pin / Unpin loop', () => {
		it('calls pinOrUnpinLoop with pin action for unpinned group', async () => {
			const mockPinOrUnpin = vi.fn().mockResolvedValue(undefined);
			render(
				<CommunityLoopsTable
					{...defaultProps}
					data={[makeLoop({ position: null })]}
					pinOrUnpinLoop={mockPinOrUnpin}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1'));
			});

			expect(mockPinOrUnpin).toHaveBeenCalledWith('loop-1', 'pin');
		});

		it('calls pinOrUnpinLoop with unpin action for pinned group', async () => {
			const mockPinOrUnpin = vi.fn().mockResolvedValue(undefined);
			render(
				<CommunityLoopsTable
					{...defaultProps}
					data={[makeLoop({ position: 1 })]}
					pinOrUnpinLoop={mockPinOrUnpin}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			});

			expect(mockPinOrUnpin).toHaveBeenCalledWith('loop-1', 'unpin');
		});

		it('shows GroupPinLimitReachedModal when pin limit is reached on pin attempt', async () => {
			render(
				<CommunityLoopsTable
					{...defaultProps}
					data={[makeLoop({ position: null })]}
					isPinLimitReached={true}
				/>,
			);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-PushPin1'));
			});

			expect(screen.getByTestId('pin-limit-modal')).toBeInTheDocument();
		});

		it('pin button is disabled when isLoading is true', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} isLoading={true} />);
			expect(screen.getByTestId('button-PushPin1')).toBeDisabled();
		});

		it('pin button is disabled without edit permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'edit') return false;
				return true;
			});
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.getByTestId('button-PushPin1')).toBeDisabled();
		});
	});

	// ─── Delete group ─────────────────────────────────────────────────────────
	describe('Delete group', () => {
		it('does not show delete modal initially', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when Delete Group is clicked', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			fireEvent.click(screen.getByTestId('button-Delete Group'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
		});

		it('passes group name to delete modal', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			fireEvent.click(screen.getByTestId('button-Delete Group'));
			expect(screen.getByTestId('delete-item-name').textContent).toBe('Test Group');
		});

		it('calls deleteLoopAPI when delete is confirmed', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);

			fireEvent.click(screen.getByTestId('button-Delete Group'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			expect(mockDeleteLoopAPI).toHaveBeenCalledWith('loop-1');
		});

		it('calls deleteLoop callback after successful deletion', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			const mockDeleteLoopCallback = vi.fn();
			render(
				<CommunityLoopsTable
					{...defaultProps}
					data={[makeLoop()]}
					deleteLoop={mockDeleteLoopCallback}
				/>,
			);

			fireEvent.click(screen.getByTestId('button-Delete Group'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			await waitFor(() => {
				expect(mockDeleteLoopCallback).toHaveBeenCalledWith('loop-1');
			});
		});

		it('closes delete modal after successful deletion', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);

			fireEvent.click(screen.getByTestId('button-Delete Group'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			await waitFor(() => {
				expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
			});
		});

		it('closes delete modal when Close is clicked', async () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			fireEvent.click(screen.getByTestId('button-Delete Group'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-close'));
			});

			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('Delete Group button is disabled without delete permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'delete') return false;
				return true;
			});
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			expect(screen.getByTestId('button-Delete Group')).toBeDisabled();
		});
	});

	// ─── Row navigation ───────────────────────────────────────────────────────
	describe('Row navigation', () => {
		it('calls router.push when row is clicked', () => {
			render(<CommunityLoopsTable {...defaultProps} data={[makeLoop()]} />);
			const row = screen.getByLabelText('Test Group').closest('tr')!;
			fireEvent.click(row);
			expect(mockPush).toHaveBeenCalledWith('manage/groups/loop-1');
		});
	});
});
