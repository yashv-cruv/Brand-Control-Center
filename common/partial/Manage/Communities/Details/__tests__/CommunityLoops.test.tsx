import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityLoops from '../CommunityLoops';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	updateLoopOrderAPI: vi.fn(),
}));

vi.mock('@lib/api/community', () => ({
	__esModule: true,
	getCommunityLoopsAPI: vi.fn(),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockDeleteCommunityLoop = vi.fn();
const mockSetCommunityLoops = vi.fn();

let mockCommunity: any = { community_id: 'com-1', name: 'Test Community', type: 1 };
let mockCommunityLoops: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		community: mockCommunity,
		communityLoops: mockCommunityLoops,
		deleteCommunityLoop: mockDeleteCommunityLoop,
		setCommunityLoops: mockSetCommunityLoops,
	})),
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
const mockOpenModal = vi.fn();

vi.mock('@context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: vi.fn(() => ({
		openModal: mockOpenModal,
		responseData: null,
	})),
}));

// ─── Lazy component mock (GroupReorderModal) ──────────────────────────────────
vi.mock('@common/partial/Manage/Loops/GroupReorderModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
	}: {
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		communityId: string;
		updateList: () => Promise<void>;
	}) =>
		isOpen ? (
			<div data-testid='reorder-modal'>
				<button data-testid='reorder-close' onClick={() => setIsOpen(false)}>
					Close
				</button>
			</div>
		) : null,
}));

// ─── CommunityLoopsTable mock ─────────────────────────────────────────────────
let capturedOnOpenModal: (() => void) | null = null;
let capturedPinOrUnpin: ((loopId: string, action: string) => Promise<void>) | null = null;

vi.mock('@common/partial/Manage/Communities/CommunityLoopsTable', () => ({
	__esModule: true,
	default: ({
		data,
		searchInputVal,
		deleteLoop,
		pinOrUnpinLoop,
		isPinLimitReached,
		isLoading,
		onOpenModal,
	}: any) => {
		capturedOnOpenModal = onOpenModal;
		capturedPinOrUnpin = pinOrUnpinLoop;
		return (
			<div data-testid='loops-table'>
				<span data-testid='loops-count'>{data.length}</span>
				<span data-testid='search-val'>{searchInputVal}</span>
				<span data-testid='pin-limit'>{isPinLimitReached ? 'reached' : 'ok'}</span>
				<button data-testid='table-open-modal' onClick={onOpenModal}>
					Open Modal
				</button>
			</div>
		);
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardActions: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardBody: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardLabel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardTitle: ({ children, tag }: { children: React.ReactNode; tag?: string }) => (
		<h4>{children}</h4>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		placeholder,
		disabled,
	}: {
		value?: string;
		onChange?: (e: any) => void;
		placeholder?: string;
		disabled?: boolean;
		id?: string;
		ariaDescribedby?: string;
	}) => (
		<input
			data-testid='search-input'
			value={value ?? ''}
			onChange={onChange}
			placeholder={placeholder}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		className?: string;
	}) => (
		<button
			data-testid={`button-${typeof children === 'string' ? children.trim() : (icon ?? 'icon-btn')}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { updateLoopOrderAPI } from '@lib/api/loop';
import { getCommunityLoopsAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';

const mockUpdateLoopOrderAPI = updateLoopOrderAPI as ReturnType<typeof vi.fn>;
const mockGetCommunityLoopsAPI = getCommunityLoopsAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeLoop = (overrides: Partial<any> = {}): any => ({
	chat_id: 'loop-1',
	position: null,
	group: {
		group_name: 'Test Group',
		group_description: 'A test group',
	},
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityLoops', () => {
	const defaultProps = {
		communityId: 'com-1',
		refetchDetails: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnOpenModal = null;
		capturedPinOrUnpin = null;
		mockCommunity = { community_id: 'com-1', name: 'Test Community', type: 1 };
		mockCommunityLoops = [];
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders CommunityLoopsTable', () => {
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('loops-table')).toBeInTheDocument();
		});

		it('shows "Groups" title', () => {
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByText(/Groups/)).toBeInTheDocument();
		});

		it('shows loop count in title when loops exist', () => {
			mockCommunityLoops = [makeLoop()];
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByText('Groups (1)')).toBeInTheDocument();
		});

		it('renders search input', () => {
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('filters loops by group name when searching', () => {
			mockCommunityLoops = [
				makeLoop({ chat_id: 'l1', group: { group_name: 'Alpha', group_description: '' } }),
				makeLoop({ chat_id: 'l2', group: { group_name: 'Beta', group_description: '' } }),
			];

			render(<CommunityLoops {...defaultProps} />);
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'alpha' },
			});

			expect(screen.getByTestId('loops-count').textContent).toBe('1');
		});

		it('shows all loops when search is cleared', () => {
			mockCommunityLoops = [
				makeLoop({ chat_id: 'l1', group: { group_name: 'Alpha', group_description: '' } }),
				makeLoop({ chat_id: 'l2', group: { group_name: 'Beta', group_description: '' } }),
			];

			render(<CommunityLoops {...defaultProps} />);
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'alpha' },
			});
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: '' },
			});

			expect(screen.getByTestId('loops-count').textContent).toBe('2');
		});
	});

	// ─── Reorder button ───────────────────────────────────────────────────────
	describe('Reorder button', () => {
		it('Reorder button is disabled when no loops exist', () => {
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('button-Reorder')).toBeDisabled();
		});

		it('Reorder button is enabled when loops exist and user has edit permission', () => {
			mockCommunityLoops = [makeLoop()];
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('button-Reorder')).not.toBeDisabled();
		});

		it('Reorder button is disabled without edit permission', () => {
			mockCommunityLoops = [makeLoop()];
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'groups' && action === 'edit' ? false : true,
			);
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('button-Reorder')).toBeDisabled();
		});

		it('opens GroupReorderModal when Reorder button is clicked', async () => {
			mockCommunityLoops = [makeLoop()];
			render(<CommunityLoops {...defaultProps} />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Reorder'));
			});

			await waitFor(() => {
				expect(screen.getByTestId('reorder-modal')).toBeInTheDocument();
			});
		});
	});

	// ─── New Group button ─────────────────────────────────────────────────────
	describe('New Group button', () => {
		it('shows New Group button when loops exist', () => {
			mockCommunityLoops = [makeLoop()];
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('button-New Group')).toBeInTheDocument();
		});

		it('hides New Group button when no loops exist', () => {
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.queryByTestId('button-New Group')).not.toBeInTheDocument();
		});

		it('New Group button is disabled without create permission', () => {
			mockCommunityLoops = [makeLoop()];
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'groups' && action === 'create' ? false : true,
			);
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('button-New Group')).toBeDisabled();
		});

		it('calls openModal with community data when New Group is clicked', () => {
			mockCommunityLoops = [makeLoop()];
			render(<CommunityLoops {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-New Group'));
			expect(mockOpenModal).toHaveBeenCalledWith('group', expect.stringContaining('com-1'));
		});
	});

	// ─── Pin limit ────────────────────────────────────────────────────────────
	describe('Pin limit', () => {
		it('passes isPinLimitReached=false when fewer than 2 groups are pinned', () => {
			mockCommunityLoops = [makeLoop({ position: 1 })];
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('pin-limit').textContent).toBe('ok');
		});

		it('passes isPinLimitReached=true when 2 or more groups are pinned', () => {
			mockCommunityLoops = [
				makeLoop({ chat_id: 'l1', position: 1 }),
				makeLoop({ chat_id: 'l2', position: 2 }),
			];
			render(<CommunityLoops {...defaultProps} />);
			expect(screen.getByTestId('pin-limit').textContent).toBe('reached');
		});
	});

	// ─── Open modal from table ────────────────────────────────────────────────
	describe('Open modal from table empty state', () => {
		it('calls openModal when table triggers onOpenModal', () => {
			render(<CommunityLoops {...defaultProps} />);
			fireEvent.click(screen.getByTestId('table-open-modal'));
			expect(mockOpenModal).toHaveBeenCalledWith('group', expect.any(String));
		});
	});

	// ─── Pin/Unpin API ────────────────────────────────────────────────────────
	describe('Pin/Unpin API', () => {
		it('calls updateLoopOrderAPI when pinOrUnpinLoop is triggered', async () => {
			mockUpdateLoopOrderAPI.mockResolvedValue({ code: 200 });
			mockGetCommunityLoopsAPI.mockResolvedValue({
				code: 200,
				data: { conversations: [] },
			});
			mockCommunityLoops = [makeLoop({ chat_id: 'loop-1', position: null })];

			render(<CommunityLoops {...defaultProps} />);

			await act(async () => {
				if (capturedPinOrUnpin) await capturedPinOrUnpin('loop-1', 'pin');
			});

			expect(mockUpdateLoopOrderAPI).toHaveBeenCalledWith(
				expect.objectContaining({
					community_uuid: 'com-1',
					conversations: expect.any(Array),
				}),
			);
		});
	});
});
