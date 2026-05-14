import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityMembers from '../CommunityMembers';

// ─── react-use mock (useDebounce executes callback immediately) ───────────────
vi.mock('react-use', () => ({
	__esModule: true,
	useDebounce: (fn: () => void, _delay: number, deps: any[]) => {
		React.useEffect(() => {
			fn();
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, deps);
	},
}));

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	getCommunityMembersAPI: vi.fn(),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetCommunityMembers = vi.fn();

let mockCommunity: any = { community_id: 'com-1', name: 'Test Community' };
let mockCommunityMembers: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		community: mockCommunity,
		communityMembers: mockCommunityMembers,
		setCommunityMembers: mockSetCommunityMembers,
	})),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedSetIsCanvasOpen: ((v: boolean) => void) | null = null;

vi.mock('@common/partial/Manage/Members/AddMembersOffCanvas', () => ({
	__esModule: true,
	default: ({
		isCanvasOpen,
		setIsCanvasOpen,
	}: {
		isCanvasOpen: boolean;
		setIsCanvasOpen: (v: boolean) => void;
		communityId?: string;
		resetPage?: () => void;
	}) => {
		capturedSetIsCanvasOpen = setIsCanvasOpen;
		return isCanvasOpen ? <div data-testid='add-members-canvas' /> : null;
	},
}));

vi.mock('@common/partial/Manage/Members/CommunityMemberTable', () => ({
	__esModule: true,
	default: ({
		data,
	}: {
		data: any[];
		paginationConfig: any;
		setPaginationConfig: any;
		updateMembersCount: any;
	}) => (
		<div data-testid='member-table'>
			<span data-testid='member-count'>{data.length}</span>
		</div>
	),
}));

vi.mock('@components/PaginationButtons', () => ({
	__esModule: true,
	default: ({
		data,
		currentPage,
		setCurrentPage,
	}: {
		data: number;
		label: string;
		setCurrentPage: (page: number) => void;
		currentPage: number;
		perPage: number;
		setPerPage: (n: number) => void;
	}) => (
		<div data-testid='pagination'>
			<span data-testid='total-count'>{data}</span>
			<button data-testid='next-page' onClick={() => setCurrentPage(currentPage + 1)}>
				Next
			</button>
		</div>
	),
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
		<h5>{children}</h5>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/forms/SearchInput', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
	}: {
		id?: string;
		value?: string;
		onChange?: (val: string) => void;
	}) => (
		<input
			data-testid='search-input'
			value={value ?? ''}
			onChange={(e) => onChange && onChange(e.target.value)}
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
	}) => (
		<button
			data-testid={`button-${typeof children === 'string' ? children.trim() : (icon ?? 'icon-btn')}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonEmptyState', () => ({
	__esModule: true,
	default: ({ title }: { title: string; iconName?: string; subTitle?: string }) => (
		<div data-testid='empty-state'>
			<span>{title}</span>
		</div>
	),
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results-state' /> : null,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getCommunityMembersAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';

const mockGetCommunityMembersAPI = getCommunityMembersAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeMember = (overrides: Partial<any> = {}): any => ({
	member_id: 'mem-1',
	name: 'Test Member',
	role: 2,
	...overrides,
});

const makeApiResponse = (members: any[] = [], noOfData = 0) => ({
	code: 200,
	data: { members, no_of_data: noOfData },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityMembers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetIsCanvasOpen = null;
		mockCommunity = { community_id: 'com-1', name: 'Test Community' };
		mockCommunityMembers = [];
		mockHasPermission.mockReturnValue(true);
		mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse([], 0));
	});

	// ─── API call on mount ────────────────────────────────────────────────────
	describe('API call on mount', () => {
		it('calls getCommunityMembersAPI on mount', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});
			expect(mockGetCommunityMembersAPI).toHaveBeenCalledWith(
				expect.objectContaining({ community_id: 'com-1' }),
			);
		});

		it('passes page_no and limit to getCommunityMembersAPI', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});
			expect(mockGetCommunityMembersAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 1, limit: 10 }),
			);
		});

		it('calls setCommunityMembers with returned members on success', async () => {
			const members = [makeMember()];
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse(members, 1));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			expect(mockSetCommunityMembers).toHaveBeenCalledWith(members);
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while fetching', () => {
			mockGetCommunityMembersAPI.mockReturnValue(new Promise(() => {}));
			render(<CommunityMembers id='com-1' />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse());

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows empty state when no members and no search', async () => {
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse([], 0));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
				expect(screen.getByText('There are no members!')).toBeInTheDocument();
			});
		});
	});

	// ─── Members table ────────────────────────────────────────────────────────
	describe('Members table', () => {
		it('shows member table when members exist', async () => {
			const members = [makeMember()];
			mockCommunityMembers = members;
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse(members, 1));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('member-table')).toBeInTheDocument();
			});
		});

		it('shows pagination when totalMembersCount > 0', async () => {
			const members = [makeMember()];
			mockCommunityMembers = members;
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse(members, 5));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('pagination')).toBeInTheDocument();
				expect(screen.getByTestId('total-count').textContent).toBe('5');
			});
		});

		it('shows Members title with count when > 0', async () => {
			const members = [makeMember()];
			mockCommunityMembers = members;
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse(members, 3));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(screen.getByText('Members (3)')).toBeInTheDocument();
			});
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('renders search input', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});

		it('tracks MemberSearched event when searching', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'john' },
				});
			});

			expect(mockTrack).toHaveBeenCalledWith('MemberSearched', { members_search: 'john' });
		});

		it('shows NoResultsState when search active with empty results', async () => {
			mockGetCommunityMembersAPI.mockResolvedValue(makeApiResponse([], 0));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'nonexistent' },
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('no-results-state')).toBeInTheDocument();
			});
		});
	});

	// ─── Add Members button ───────────────────────────────────────────────────
	describe('Add Members button', () => {
		it('renders Add Members button', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});
			expect(screen.getByTestId('button-Add Members')).toBeInTheDocument();
		});

		it('Add Members button is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'community_members' && action === 'create' ? false : true,
			);

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			expect(screen.getByTestId('button-Add Members')).toBeDisabled();
		});

		it('opens AddMembersOffCanvas when Add Members is clicked', async () => {
			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Add Members'));
			});

			expect(screen.getByTestId('add-members-canvas')).toBeInTheDocument();
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('calls setCommunityMembers with empty array on API error', async () => {
			mockGetCommunityMembersAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<CommunityMembers id='com-1' />);
			});

			await waitFor(() => {
				expect(mockSetCommunityMembers).toHaveBeenCalledWith([]);
			});
		});
	});
});
