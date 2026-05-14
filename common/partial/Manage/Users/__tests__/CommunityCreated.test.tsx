import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityCreatedModal from '../CommunityCreated';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/brand', () => ({
	__esModule: true,
	getCommunitiesByUser: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	onImageError: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Debounce mock ────────────────────────────────────────────────────────────
vi.mock('../../../../helpers/helpers', () => ({
	__esModule: true,
	debounce: (fn: (...args: any[]) => void) => fn,
}));

// ─── Asset mocks ──────────────────────────────────────────────────────────────
vi.mock('@assets/images/user-placeholder.png', () => ({
	__esModule: true,
	default: 'user-placeholder.png',
}));

vi.mock('@assets/icons/ic-earth', () => ({
	__esModule: true,
	IcEarth: ({ className }: { className?: string }) => (
		<span data-testid='ic-earth' className={className} />
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => ({
	__esModule: true,
	default: ({
		isOpen,
		children,
	}: {
		isOpen: boolean;
		children?: React.ReactNode;
		setOpen?: (v: boolean) => void;
		titleId?: string;
		isBodyScroll?: boolean;
		placement?: string;
	}) => (isOpen ? <div data-testid='off-canvas'>{children}</div> : null),
	OffCanvasHeader: ({
		children,
		setOpen,
	}: {
		children?: React.ReactNode;
		setOpen?: (v: boolean) => void;
	}) => (
		<div data-testid='off-canvas-header'>
			{children}
			{setOpen && (
				<button data-testid='offcanvas-close' onClick={() => setOpen(false)}>
					Close
				</button>
			)}
		</div>
	),
	OffCanvasBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='off-canvas-body'>{children}</div>
	),
	OffCanvasTitle: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
		<div data-testid='off-canvas-title'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		placeholder,
		id,
	}: {
		value?: string;
		onChange?: (e: any) => void;
		placeholder?: string;
		id?: string;
		'aria-label'?: string;
		'aria-describedby'?: string;
	}) => (
		<input
			data-testid='search-input'
			id={id}
			value={value}
			onChange={onChange}
			placeholder={placeholder}
		/>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		className,
	}: {
		icon: string;
		className?: string;
		size?: string;
		forceFamily?: string;
	}) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src }: { src: string; size?: number; placeholder?: string; onError?: any }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color }: { color?: string }) => <div data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ iconSize }: { iconSize?: string }) => (
		<div data-testid='no-results'>No results</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getCommunitiesByUser } from '@lib/api/brand';

const mockGetCommunitiesByUser = getCommunitiesByUser as ReturnType<typeof vi.fn>;

const makeCommunity = (overrides: Partial<any> = {}) => ({
	community_id: 'com-1',
	handle: 'test-community',
	slug: 'test-community',
	name: 'Test Community',
	description: 'A test community description',
	color_code: '#fff',
	text_color_code: '#000',
	dp: 'http://example.com/dp.jpg',
	dp_s: 'http://example.com/dp_s.jpg',
	dp_m: 'http://example.com/dp_m.jpg',
	dp_l: 'http://example.com/dp_l.jpg',
	no_of_loops: 5,
	no_of_videos: 10,
	type: 1,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityCreatedModal', () => {
	const mockSetCreatedCommunities = vi.fn();

	const defaultProps = {
		createdCommunities: true,
		setCreatedCommunities: mockSetCreatedCommunities,
		userId: 'user-1',
		listType: 'user_comunity_created' as string | null,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		// Mock IntersectionObserver as a proper constructor
		class MockIntersectionObserver {
			observe = vi.fn();
			disconnect = vi.fn();
			unobserve = vi.fn();
			constructor(_cb: IntersectionObserverCallback) {}
		}
		vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
		mockGetCommunitiesByUser.mockResolvedValue({
			data: { communities: [] },
		});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders off-canvas when createdCommunities is true', async () => {
			render(<CommunityCreatedModal {...defaultProps} />);
			expect(screen.getByTestId('off-canvas')).toBeInTheDocument();
		});

		it('does not render when createdCommunities is false', () => {
			render(<CommunityCreatedModal {...defaultProps} createdCommunities={false} />);
			expect(screen.queryByTestId('off-canvas')).not.toBeInTheDocument();
		});

		it('renders "Communities Created" title for user_comunity_created listType', async () => {
			render(<CommunityCreatedModal {...defaultProps} listType='user_comunity_created' />);
			expect(screen.getByText('Communities Created')).toBeInTheDocument();
		});

		it('renders "Communities Joined" title for user_community_joined listType', async () => {
			render(<CommunityCreatedModal {...defaultProps} listType='user_community_joined' />);
			expect(screen.getByText('Communities Joined')).toBeInTheDocument();
		});

		it('renders search input', () => {
			render(<CommunityCreatedModal {...defaultProps} />);
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner on initial load', async () => {
			mockGetCommunitiesByUser.mockImplementation(
				() => new Promise(() => {}), // never resolves
			);
			render(<CommunityCreatedModal {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows no-results state when communities list is empty', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});

	// ─── Communities list ─────────────────────────────────────────────────────
	describe('Communities list', () => {
		it('renders community name when communities are loaded', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Community')).toBeInTheDocument();
			});
		});

		it('renders community handle with @ prefix', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('@test-community')).toBeInTheDocument();
			});
		});

		it('renders community description when present', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('A test community description')).toBeInTheDocument();
			});
		});

		it('renders groups and videos count', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText(/5 Groups/)).toBeInTheDocument();
				expect(screen.getByText(/10 Videos/)).toBeInTheDocument();
			});
		});

		it('renders "Public" badge for type 1 community', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity({ type: 1 })] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Public')).toBeInTheDocument();
			});
		});

		it('renders "Private" badge for type 2 community', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [makeCommunity({ type: 2 })] },
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Private')).toBeInTheDocument();
			});
		});

		it('truncates community name longer than 20 chars', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: {
					communities: [
						makeCommunity({ name: 'A Very Long Community Name That Exceeds Limit' }),
					],
				},
			});
			await act(async () => {
				render(<CommunityCreatedModal {...defaultProps} />);
			});
			// slice(0, 17) = "A Very Long Commu"
			await waitFor(() => {
				expect(screen.getByText('A Very Long Commu...')).toBeInTheDocument();
			});
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getCommunitiesByUser with correct payload for user_comunity_created', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [] },
			});
			await act(async () => {
				render(
					<CommunityCreatedModal {...defaultProps} listType='user_comunity_created' />,
				);
			});
			await waitFor(() => {
				expect(mockGetCommunitiesByUser).toHaveBeenCalledWith(
					expect.objectContaining({
						user_id: 'user-1',
						user_comunity_created: true,
					}),
				);
			});
		});

		it('calls getCommunitiesByUser with correct payload for user_community_joined', async () => {
			mockGetCommunitiesByUser.mockResolvedValue({
				data: { communities: [] },
			});
			await act(async () => {
				render(
					<CommunityCreatedModal {...defaultProps} listType='user_community_joined' />,
				);
			});
			await waitFor(() => {
				expect(mockGetCommunitiesByUser).toHaveBeenCalledWith(
					expect.objectContaining({
						user_id: 'user-1',
						user_community_joined: true,
					}),
				);
			});
		});

		it('does not call API when userId is null', async () => {
			render(<CommunityCreatedModal {...defaultProps} userId={null} />);
			await waitFor(() => {
				expect(mockGetCommunitiesByUser).not.toHaveBeenCalled();
			});
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('updates search input value when user types', async () => {
			render(<CommunityCreatedModal {...defaultProps} />);
			const input = screen.getByTestId('search-input');
			fireEvent.change(input, { target: { value: 'test' } });
			expect((input as HTMLInputElement).value).toBe('test');
		});
	});
});
