import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import ReorderComponents from '../ReorderCommunities';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	getCommunitiesAPI: vi.fn(),
	changeCommunitiesOrderAPI: vi.fn(),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetPinCommunities = vi.fn();
let mockCommunities: any[] = [];
let mockPinCommunities: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		communities: mockCommunities,
		pinCommunities: mockPinCommunities,
		setPinCommunities: mockSetPinCommunities,
	})),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/assignCommunityPositions', () => ({
	__esModule: true,
	assignCommunityPositions: vi.fn((list: any[]) =>
		list.map((item: any, i: number) => ({ ...item, position: item.position ?? null })),
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ isShown }: { isShown?: boolean }) =>
		isShown ? <div data-testid='no-results' /> : null,
}));

// ─── Debounce bypass ──────────────────────────────────────────────────────────
vi.mock('@helpers/helpers', () => ({
	__esModule: true,
	debounce: (fn: (...args: any[]) => any) => fn,
}));

// ─── DnD mock ─────────────────────────────────────────────────────────────────
vi.mock('@hello-pangea/dnd', () => ({
	__esModule: true,
	DragDropContext: ({
		children,
		onDragEnd,
	}: {
		children: React.ReactNode;
		onDragEnd: (result: any) => void;
	}) => <div data-testid='dnd-context'>{children}</div>,
	Droppable: ({
		children,
	}: {
		children: (provided: any) => React.ReactNode;
		droppableId: string;
		type?: string;
	}) =>
		children({
			innerRef: () => {},
			droppableProps: { 'data-rbd-droppable-id': 'droppable' },
			placeholder: null,
		}),
	Draggable: ({
		children,
		draggableId,
		index,
	}: {
		children: (provided: any, snapshot: any) => React.ReactNode;
		draggableId: string;
		index: number;
	}) =>
		children(
			{
				innerRef: vi.fn(),
				draggableProps: { style: {}, 'data-rbd-draggable-id': draggableId },
				dragHandleProps: {},
			},
			{ isDragging: false },
		),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
		setIsOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setIsOpen?: (v: boolean) => void;
		isCentered?: boolean;
		isScrollable?: boolean;
		isAnimation?: boolean;
		isStaticBackdrop?: boolean;
		size?: string;
		titleId?: string;
	}) => (isOpen ? <div data-testid='reorder-modal'>{children}</div> : null),
	ModalBody: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
	ModalHeader: ({
		children,
		setIsOpen,
	}: {
		children: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
	}) => <div data-testid='modal-header'>{children}</div>,
	ModalTitle: ({
		children,
		id,
		className,
	}: {
		children: React.ReactNode;
		id?: string;
		className?: string;
	}) => <h4 data-testid='modal-title'>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
		isLink?: boolean;
	}) => {
		const text = Array.isArray(children)
			? ((children.find((c) => typeof c === 'string') as string | undefined)?.trim() ?? '')
			: typeof children === 'string'
				? children.trim()
				: '';
		const label = text.replace(/\s+/g, '-') || 'default';
		return (
			<button data-testid={`button-${label}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({
		children,
		className,
	}: {
		children: React.ReactNode;
		className?: string;
		shadow?: string;
	}) => <div data-testid='card'>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: (props: any) => (
		<input
			data-testid='search-input'
			value={props.value ?? ''}
			onChange={props.onChange}
			placeholder={props.placeholder}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({
		className,
		isSmall,
	}: {
		color?: string;
		className?: string;
		isSmall?: boolean;
	}) => <span data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, size, className }: { icon: string; size?: string; className?: string }) => (
		<span data-testid={`icon-${icon}`} />
	),
}));

// ─── ReorderCard mock ─────────────────────────────────────────────────────────
vi.mock('../ReorderCard', () => ({
	__esModule: true,
	default: ({
		community,
		isPinned,
		onPinAdd,
		onPinRemove,
	}: {
		community: any;
		isPinned?: boolean;
		isDragging?: boolean;
		dndProps?: any;
		onPinAdd?: (item: any) => void;
		onPinRemove?: (item: any) => void;
	}) => (
		<div data-testid={`reorder-card-${community.community_id}`}>
			<span>{community.name}</span>
			{isPinned && (
				<button
					data-testid={`unpin-${community.community_id}`}
					onClick={() => onPinRemove && onPinRemove(community)}>
					Unpin
				</button>
			)}
			{!isPinned && (
				<button
					data-testid={`pin-${community.community_id}`}
					onClick={() => onPinAdd && onPinAdd(community)}>
					Pin
				</button>
			)}
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getCommunitiesAPI, changeCommunitiesOrderAPI } from '@lib/api/onbordingstep';

const mockGetCommunitiesAPI = getCommunitiesAPI as ReturnType<typeof vi.fn>;
const mockChangeCommunitiesOrderAPI = changeCommunitiesOrderAPI as ReturnType<typeof vi.fn>;

const makeCommunity = (overrides: Partial<any> = {}): any => ({
	community_id: 'com-1',
	name: 'Test Community',
	handle: 'test-community',
	no_of_loops: 3,
	no_of_members: 50,
	no_of_videos: 20,
	dp: 'dp.jpg',
	dp_s: 'dp_s.jpg',
	position: null,
	...overrides,
});

const makeApiResponse = (communities: any[] = [], overrides: Partial<any> = {}) => ({
	code: 200,
	data: { communities, no_of_data: communities.length, ...overrides },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ReorderCommunities', () => {
	const mockSetIsOpenModal = vi.fn();
	const mockOnSuccess = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		mockCommunities = [];
		mockPinCommunities = [];
		mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());
	});

	// ─── Visibility ───────────────────────────────────────────────────────────
	describe('Modal visibility', () => {
		it('does not render modal when isOpenModal=false', () => {
			render(
				<ReorderComponents
					isOpenModal={false}
					setIsOpenModal={mockSetIsOpenModal}
					onSuccess={mockOnSuccess}
				/>,
			);
			expect(screen.queryByTestId('reorder-modal')).not.toBeInTheDocument();
		});

		it('renders modal when isOpenModal=true', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			expect(screen.getByTestId('reorder-modal')).toBeInTheDocument();
		});

		it('shows "Reorder Communities" title when open', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			expect(screen.getByTestId('modal-title').textContent).toBe('Reorder Communities');
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while fetching communities', () => {
			mockGetCommunitiesAPI.mockReturnValue(new Promise(() => {}));

			render(
				<ReorderComponents
					isOpenModal={true}
					setIsOpenModal={mockSetIsOpenModal}
					onSuccess={mockOnSuccess}
				/>,
			);

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after communities load', async () => {
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getCommunitiesAPI when modal opens', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			expect(mockGetCommunitiesAPI).toHaveBeenCalled();
		});

		it('passes page_no and limit to getCommunitiesAPI', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			expect(mockGetCommunitiesAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 1, limit: 40 }),
			);
		});
	});

	// ─── Pinned communities section ───────────────────────────────────────────
	describe('Pinned communities section', () => {
		it('shows "Pinned Communities" section label', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			await waitFor(() => {
				expect(screen.getByText('Pinned Communities')).toBeInTheDocument();
			});
		});

		it('shows empty pinned state when no communities are pinned', async () => {
			mockPinCommunities = [];

			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => {
				expect(screen.getByText('There are no pinned communities!')).toBeInTheDocument();
			});
		});

		it('shows pinned count when communities are pinned', async () => {
			mockPinCommunities = [makeCommunity({ position: 0 })];

			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => {
				expect(screen.getByText('Pinned Communities (1)')).toBeInTheDocument();
			});
		});
	});

	// ─── Other communities section ────────────────────────────────────────────
	describe('Other communities section', () => {
		it('shows "Other Communities" section label', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			await waitFor(() => {
				expect(screen.getByText('Other Communities')).toBeInTheDocument();
			});
		});
	});

	// ─── Footer actions ───────────────────────────────────────────────────────
	describe('Footer actions', () => {
		it('shows Cancel button', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Cancel')).toBeInTheDocument();
			});
		});

		it('Cancel button calls setIsOpenModal(false)', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => screen.getByTestId('button-Cancel'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Cancel'));
			});

			expect(mockSetIsOpenModal).toHaveBeenCalledWith(false);
		});

		it('tracks ReorderComunitiesCancelled when Cancel is clicked', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => screen.getByTestId('button-Cancel'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Cancel'));
			});

			expect(mockTrack).toHaveBeenCalledWith('ReorderComunitiesCancelled', {});
		});

		it('Save Changes button is disabled when no reorder has been made', async () => {
			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-Save-Changes')).toBeDisabled();
			});
		});

		it('calls changeCommunitiesOrderAPI when Save Changes is clicked after reorder', async () => {
			mockPinCommunities = [makeCommunity({ position: 0 })];
			mockChangeCommunitiesOrderAPI.mockResolvedValue({ code: 200, message: 'Success' });
			const unPinnedCom = makeCommunity({ community_id: 'com-2', position: null });
			mockGetCommunitiesAPI.mockResolvedValue(makeApiResponse([unPinnedCom]));

			await act(async () => {
				render(
					<ReorderComponents
						isOpenModal={true}
						setIsOpenModal={mockSetIsOpenModal}
						onSuccess={mockOnSuccess}
					/>,
				);
			});

			await waitFor(() => screen.queryByTestId('spinner') === null);

			// Pin a community to enable Save Changes
			await act(async () => {
				const pinBtn = screen.queryByTestId('pin-com-2');
				if (pinBtn) fireEvent.click(pinBtn);
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-Save-Changes')).not.toBeDisabled();
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Save-Changes'));
			});

			await waitFor(() => {
				expect(mockChangeCommunitiesOrderAPI).toHaveBeenCalled();
			});
		});
	});
});
