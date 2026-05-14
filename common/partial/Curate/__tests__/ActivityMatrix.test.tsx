import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';

import ActivityMatrix from '../ActivityMatrix';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card'>{children}</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, color }: { icon?: string; color?: string }) => (
		<span data-testid={`icon-${icon}`} data-color={color} />
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
	}) => (
		<button onClick={onClick} disabled={isDisable} data-color={color ?? ''}>
			{children}
		</button>
	),
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
vi.mock('../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

import { useCurateActivity } from '../Context/Activity';

const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockSetFilterConfig = vi.fn();
const mockSetFetchingCommunityDetails = vi.fn();
const mockSetSelectedVideos = vi.fn();
const mockUpdateCommunitiesList = vi.fn();
const mockUpdateCommunityDetails = vi.fn();
const mockPush = vi.fn(() => Promise.resolve(true));

const makeDefaultContext = (overrides: Record<string, any> = {}) => ({
	stats: [
		{ label: 'Awaiting approval', count: 10 },
		{ label: 'Processing', count: 5 },
		{ label: 'Scheduled', count: 3 },
		{ label: 'Approved', count: 20 },
		{ label: 'Rejected', count: 2 },
	],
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
	fetchingCommunityDetails: false,
	setFetchingCommunityDetails: mockSetFetchingCommunityDetails,
	setSelectedVideos: mockSetSelectedVideos,
	updateCommunitiesList: mockUpdateCommunitiesList,
	updateCommunityDetails: mockUpdateCommunityDetails,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ActivityMatrix', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivity.mockReturnValue(makeDefaultContext());
		mockUpdateCommunitiesList.mockResolvedValue([]);
		mockUpdateCommunityDetails.mockResolvedValue(undefined);
		vi.mocked(useRouter).mockReturnValue({
			pathname: '/curate',
			query: { status: 'pending' },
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
		it('renders the card container when stats are available', () => {
			render(<ActivityMatrix />);
			expect(screen.getByTestId('card')).toBeInTheDocument();
		});

		it('renders 5 status buttons', () => {
			render(<ActivityMatrix />);
			expect(screen.getAllByRole('button')).toHaveLength(5);
		});

		it('renders all five status titles', () => {
			render(<ActivityMatrix />);
			expect(screen.getByText('Awaiting to post')).toBeInTheDocument();
			expect(screen.getByText('Processing')).toBeInTheDocument();
			expect(screen.getByText('Scheduled to post')).toBeInTheDocument();
			expect(screen.getByText('Approved')).toBeInTheDocument();
			expect(screen.getByText('Rejected')).toBeInTheDocument();
		});

		it('displays stat counts from context', () => {
			render(<ActivityMatrix />);
			expect(screen.getByText('10')).toBeInTheDocument();
			expect(screen.getByText('5')).toBeInTheDocument();
			expect(screen.getByText('3')).toBeInTheDocument();
			expect(screen.getByText('20')).toBeInTheDocument();
			expect(screen.getByText('2')).toBeInTheDocument();
		});

		it('does not render status buttons when stats array is empty', () => {
			mockUseCurateActivity.mockReturnValue(makeDefaultContext({ stats: [] }));
			render(<ActivityMatrix />);
			expect(screen.queryByRole('button')).not.toBeInTheDocument();
		});

		it('renders Circle icons for each status item', () => {
			render(<ActivityMatrix />);
			expect(screen.getAllByTestId('icon-Circle')).toHaveLength(5);
		});
	});

	// ─── Active status highlighting ────────────────────────────────────────────
	describe('Active status highlighting', () => {
		it('marks the pending button active (color=info) when router query is pending', () => {
			render(<ActivityMatrix />);
			const buttons = screen.getAllByRole('button');
			expect(buttons[0]).toHaveAttribute('data-color', 'info');
		});

		it('marks the approved button active when router query status is approved', () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { status: 'approved' },
				push: mockPush,
			} as any);
			render(<ActivityMatrix />);
			const buttons = screen.getAllByRole('button');
			// approved is index 3
			expect(buttons[3]).toHaveAttribute('data-color', 'info');
		});

		it('marks the rejected button active when router query status is rejected', () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { status: 'rejected' },
				push: mockPush,
			} as any);
			render(<ActivityMatrix />);
			const buttons = screen.getAllByRole('button');
			// rejected is index 4
			expect(buttons[4]).toHaveAttribute('data-color', 'info');
		});

		it('non-active buttons have no color attribute', () => {
			render(<ActivityMatrix />);
			const buttons = screen.getAllByRole('button');
			// processing (index 1) is not active when status=pending
			expect(buttons[1]).toHaveAttribute('data-color', '');
		});
	});

	// ─── Status click – list view ──────────────────────────────────────────────
	describe('Status click in list view', () => {
		it('resets video selection to empty on status click', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
		});

		it('calls setFilterConfig with the clicked status', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			expect(mockSetFilterConfig).toHaveBeenCalledWith(
				expect.objectContaining({ statusFilter: 'processing' }),
			);
		});

		it('clears fromDate and toDate when clicking a status', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			expect(mockSetFilterConfig).toHaveBeenCalledWith(
				expect.objectContaining({ fromDate: undefined, toDate: undefined }),
			);
		});

		it('calls updateCommunitiesList with the new status', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockUpdateCommunitiesList).toHaveBeenCalledWith(
					expect.objectContaining({ statusFilter: 'processing' }),
				);
			});
		});

		it('auto-selects the first community returned and fetches its details', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([{ id: 'comm-1', name: 'Community One' }]);
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockUpdateCommunityDetails).toHaveBeenCalled();
			});
		});

		it('does not call updateCommunityDetails when communities list is empty', async () => {
			mockUpdateCommunitiesList.mockResolvedValue([]);
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockUpdateCommunitiesList).toHaveBeenCalled();
			});
			expect(mockUpdateCommunityDetails).not.toHaveBeenCalled();
		});

		it('calls router.push with the clicked status in the query', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockPush).toHaveBeenCalledWith(
					expect.objectContaining({
						query: expect.objectContaining({ status: 'processing' }),
					}),
					undefined,
				);
			});
		});

		it('calls setFetchingCommunityDetails(true) before fetching and false in finally', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockSetFetchingCommunityDetails).toHaveBeenCalledWith(true);
				expect(mockSetFetchingCommunityDetails).toHaveBeenCalledWith(false);
			});
		});
	});

	// ─── Status click – grid view ──────────────────────────────────────────────
	describe('Status click in grid view', () => {
		beforeEach(() => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { status: 'pending', view: 'grid' },
				push: mockPush,
			} as any);
		});

		it('does NOT call updateCommunitiesList in grid view', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			expect(mockUpdateCommunitiesList).not.toHaveBeenCalled();
		});

		it('still calls setFilterConfig in grid view', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			expect(mockSetFilterConfig).toHaveBeenCalledWith(
				expect.objectContaining({ statusFilter: 'processing' }),
			);
		});

		it('still calls router.push in grid view', async () => {
			render(<ActivityMatrix />);
			const [, processingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(processingBtn);
			});
			await waitFor(() => {
				expect(mockPush).toHaveBeenCalled();
			});
		});
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state (fetchingCommunityDetails=true)', () => {
		it('disables all buttons while loading', () => {
			mockUseCurateActivity.mockReturnValue(
				makeDefaultContext({ fetchingCommunityDetails: true }),
			);
			render(<ActivityMatrix />);
			screen.getAllByRole('button').forEach((btn) => {
				expect(btn).toBeDisabled();
			});
		});

		it('prevents setFilterConfig from being called when loading', async () => {
			mockUseCurateActivity.mockReturnValue(
				makeDefaultContext({ fetchingCommunityDetails: true }),
			);
			render(<ActivityMatrix />);
			const [pendingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(pendingBtn);
			});
			expect(mockSetFilterConfig).not.toHaveBeenCalled();
		});

		it('prevents updateCommunitiesList from being called when loading', async () => {
			mockUseCurateActivity.mockReturnValue(
				makeDefaultContext({ fetchingCommunityDetails: true }),
			);
			render(<ActivityMatrix />);
			const [pendingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(pendingBtn);
			});
			expect(mockUpdateCommunitiesList).not.toHaveBeenCalled();
		});
	});

	// ─── cancelOngoingLoad prop ────────────────────────────────────────────────
	describe('cancelOngoingLoad prop', () => {
		it('calls cancelOngoingLoad when a status button is clicked', async () => {
			const mockCancel = vi.fn();
			render(<ActivityMatrix cancelOngoingLoad={mockCancel} />);
			const [pendingBtn] = screen.getAllByRole('button');
			await act(async () => {
				fireEvent.click(pendingBtn);
			});
			expect(mockCancel).toHaveBeenCalled();
		});

		it('renders without error when cancelOngoingLoad is not provided', () => {
			expect(() => render(<ActivityMatrix />)).not.toThrow();
		});
	});
});
