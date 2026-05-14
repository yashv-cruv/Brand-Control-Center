import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupMembers from '../GroupMembers';

// ─── react-use / debounce mock — executes callback immediately ─────────────────
vi.mock('../../../../../../helpers/helpers', async (importOriginal) => {
	const actual = (await importOriginal()) as any;
	return {
		...actual,
		debounce: (fn: (...args: any[]) => void) => fn,
	};
});

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/manage', () => ({
	__esModule: true,
	getLoopCollaboratorsAPI: vi.fn(),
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

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedSetIsCanvasOpen: ((v: boolean) => void) | null = null;

vi.mock('../../AddGroupMemberDrawer', () => ({
	__esModule: true,
	default: ({
		isCanvasOpen,
		setIsCanvasOpen,
	}: {
		groupId: string;
		isCanvasOpen: boolean;
		setIsCanvasOpen: (v: boolean) => void;
		resetPage: (type: number) => void;
		metadata: any;
	}) => {
		capturedSetIsCanvasOpen = setIsCanvasOpen;
		return isCanvasOpen ? <div data-testid='add-member-drawer' /> : null;
	},
}));

vi.mock('../../GroupMembersTable', () => ({
	__esModule: true,
	default: ({
		data,
		memberRemoved,
	}: {
		data: any[];
		totalMembersCount: number;
		groupId: string;
		paginationConfig: any;
		setPaginationConfig: any;
		memberRemoved: (id: string) => void;
	}) => (
		<div data-testid='members-table'>
			<span data-testid='member-count'>{data.length}</span>
			<button data-testid='trigger-remove' onClick={() => memberRemoved('mem-1')}>
				Remove
			</button>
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
	CardBody: ({
		children,
	}: {
		children: React.ReactNode;
		isScrollable?: boolean;
		className?: string;
	}) => <div>{children}</div>,
	CardHeader: ({ children }: { children: React.ReactNode; className?: string }) => (
		<div>{children}</div>
	),
	CardLabel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardTitle: ({ children, tag }: { children: React.ReactNode; tag?: string }) => (
		<h5>{children}</h5>
	),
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
		placeholder?: string;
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
	default: ({
		title,
		action,
	}: {
		title: string;
		iconName?: string;
		subTitle?: string;
		action?: any;
	}) => (
		<div data-testid='empty-state'>
			<span>{title}</span>
			{action && (
				<button
					data-testid='empty-state-action'
					disabled={action.props?.isDisable}
					onClick={action.props?.onClick}>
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getLoopCollaboratorsAPI } from '@lib/api/manage';
import { hasPermission } from '@common/function/permissionUtils';

const mockGetLoopCollaboratorsAPI = getLoopCollaboratorsAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeMember = (overrides: Partial<any> = {}): any => ({
	member_id: 'mem-1',
	name: 'Test Member',
	nickname: 'testmember',
	is_active_user: true,
	...overrides,
});

const makeGroupDetails = (): any => ({
	chat_id: 'group-1',
	group: { group_name: 'Test Group', group_description: '' },
	community: { name: 'Test Community' },
});

const makeApiResponse = (collaborators: any[] = [], no_of_data = 0) => ({
	code: 200,
	data: { collaborators, no_of_data },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupMembers', () => {
	const mockHandleMemberRemoved = vi.fn();

	const defaultProps = {
		groupId: 'group-1',
		groupDetails: makeGroupDetails(),
		handleMemberRemoved: mockHandleMemberRemoved,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetIsCanvasOpen = null;
		mockHasPermission.mockReturnValue(true);
		mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([], 0));
	});

	// ─── API call on mount ────────────────────────────────────────────────────
	describe('API call on mount', () => {
		it('calls getLoopCollaboratorsAPI on mount', async () => {
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			expect(mockGetLoopCollaboratorsAPI).toHaveBeenCalledWith(
				expect.objectContaining({ chat_id: 'group-1' }),
			);
		});

		it('passes page_no and limit to API', async () => {
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			expect(mockGetLoopCollaboratorsAPI).toHaveBeenCalledWith(
				expect.objectContaining({ page_no: 1, limit: 10 }),
			);
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while fetching', () => {
			mockGetLoopCollaboratorsAPI.mockReturnValue(new Promise(() => {}));
			render(<GroupMembers {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows empty state when no members and no search', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
				expect(screen.getByText('No members found')).toBeInTheDocument();
			});
		});

		it('empty state Add Members button is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'group_members' && action === 'create' ? false : true,
			);
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state-action')).toBeDisabled();
			});
		});
	});

	// ─── Members table ────────────────────────────────────────────────────────
	describe('Members table', () => {
		it('shows members table when members exist', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('members-table')).toBeInTheDocument();
			});
		});

		it('shows pagination when totalMembersCount > 0', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 5));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('pagination')).toBeInTheDocument();
				expect(screen.getByTestId('total-count').textContent).toBe('5');
			});
		});

		it('shows Members title with count when > 0', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 3));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Members (3)')).toBeInTheDocument();
			});
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('shows search input when members exist', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('search-input')).toBeInTheDocument();
			});
		});

		it('tracks CollaboratorsSearched event when searching', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'john' },
				});
			});
			expect(mockTrack).toHaveBeenCalledWith('CollaboratorsSearched', {
				collaborators_search: 'john',
			});
		});

		it('hides members table when search returns no results', async () => {
			mockGetLoopCollaboratorsAPI
				.mockResolvedValueOnce(makeApiResponse([makeMember()], 1))
				.mockResolvedValueOnce(makeApiResponse([], 0));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('search-input'), {
					target: { value: 'nonexistent' },
				});
			});
			await waitFor(() => {
				expect(screen.queryByTestId('members-table')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Add Members button ───────────────────────────────────────────────────
	describe('Add Members button', () => {
		it('renders Add Members button when members exist', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Add Members')).toBeInTheDocument();
			});
		});

		it('Add Members button is disabled without create permission', async () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'group_members' && action === 'create' ? false : true,
			);
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Add Members')).toBeDisabled();
			});
		});

		it('opens AddGroupMemberDrawer when Add Members is clicked', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Add Members'));
			});
			expect(screen.getByTestId('add-member-drawer')).toBeInTheDocument();
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('shows empty state on API error', async () => {
			mockGetLoopCollaboratorsAPI.mockRejectedValue(new Error('Network error'));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('empty-state')).toBeInTheDocument();
			});
		});
	});

	// ─── Member removal ───────────────────────────────────────────────────────
	describe('Member removal', () => {
		it('calls handleMemberRemoved when a member is removed from table', async () => {
			mockGetLoopCollaboratorsAPI.mockResolvedValue(makeApiResponse([makeMember()], 1));
			await act(async () => {
				render(<GroupMembers {...defaultProps} />);
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-remove'));
			});
			expect(mockHandleMemberRemoved).toHaveBeenCalled();
		});
	});
});
