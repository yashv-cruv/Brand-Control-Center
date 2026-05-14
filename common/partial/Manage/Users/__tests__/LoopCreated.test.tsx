import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import LoopCreatedModal from '../LoopCreated';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/brand', () => ({
	__esModule: true,
	getLoopsByUser: vi.fn(),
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
	OffCanvasTitle: ({
		children,
		className,
	}: {
		children?: React.ReactNode;
		id?: string;
		className?: string;
	}) => <div data-testid='off-canvas-title'>{children}</div>,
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
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: () => <div data-testid='no-results'>No results</div>,
}));

vi.mock('@common/partial/OnboardSteps/BuildCommunities/DecorativeList', () => ({
	__esModule: true,
	DecorativeList: ({
		children,
	}: {
		children?: React.ReactNode;
		curvatureMarginFromTop?: number;
	}) => <ul data-testid='decorative-list'>{children}</ul>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getLoopsByUser } from '@lib/api/brand';

const mockGetLoopsByUser = getLoopsByUser as ReturnType<typeof vi.fn>;

const makeLoop = (overrides: Partial<any> = {}) => ({
	name: 'Test Loop',
	access: [{ action_id: 3, access_type_id: 5 }],
	...overrides,
});

const makeCommunity = (overrides: Partial<any> = {}) => ({
	community_id: 'com-1',
	handle: 'test-community',
	name: 'Test Community',
	description: 'A test community',
	color_code: '#fff',
	text_color_code: '#000',
	dp: 'http://example.com/dp.jpg',
	dp_s: 'http://example.com/dp_s.jpg',
	dp_m: 'http://example.com/dp_m.jpg',
	dp_l: 'http://example.com/dp_l.jpg',
	type: 1,
	loops: [makeLoop()],
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('LoopCreatedModal', () => {
	const mockSetCreatedLoops = vi.fn();

	const defaultProps = {
		createdLoops: true,
		setCreatedLoops: mockSetCreatedLoops,
		userId: 'user-1',
		listType: 'user_created_loop' as string | null,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		mockGetLoopsByUser.mockResolvedValue({
			data: { loops: [] },
		});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders off-canvas when createdLoops is true', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			expect(screen.getByTestId('off-canvas')).toBeInTheDocument();
		});

		it('does not render when createdLoops is false', () => {
			render(<LoopCreatedModal {...defaultProps} createdLoops={false} />);
			expect(screen.queryByTestId('off-canvas')).not.toBeInTheDocument();
		});

		it('renders "Groups Created" title for user_created_loop listType', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} listType='user_created_loop' />);
			});
			expect(screen.getByText('Groups Created')).toBeInTheDocument();
		});

		it('renders "Groups Joined" title for user_joined_loop listType', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} listType='user_joined_loop' />);
			});
			expect(screen.getByText('Groups Joined')).toBeInTheDocument();
		});

		it('renders search input', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while loading', () => {
			mockGetLoopsByUser.mockImplementation(() => new Promise(() => {}));
			render(<LoopCreatedModal {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after load completes', async () => {
			mockGetLoopsByUser.mockResolvedValue({ data: { loops: [] } });
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows no-results when loops list is empty', async () => {
			mockGetLoopsByUser.mockResolvedValue({ data: { loops: [] } });
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});

	// ─── Communities with loops list ──────────────────────────────────────────
	describe('Communities with loops list', () => {
		it('renders community name when loops are loaded', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Community')).toBeInTheDocument();
			});
		});

		it('renders community handle with @ prefix', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('@test-community')).toBeInTheDocument();
			});
		});

		it('renders loop name within community', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
		});

		it('renders "Public" for type 1 community', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: { loops: [makeCommunity({ type: 1 })] },
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Public')).toBeInTheDocument();
			});
		});

		it('renders "Private" for type 2 community', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: { loops: [makeCommunity({ type: 2 })] },
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Private')).toBeInTheDocument();
			});
		});
	});

	// ─── Loop privacy info ────────────────────────────────────────────────────
	describe('Loop privacy info', () => {
		it('shows "Everyone" for actionId=3, accessTypeId=5', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: {
					loops: [
						makeCommunity({
							loops: [makeLoop({ access: [{ action_id: 3, access_type_id: 5 }] })],
						}),
					],
				},
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Everyone')).toBeInTheDocument();
			});
		});

		it('shows "Visible to community members only" for actionId=4, accessTypeId=7', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: {
					loops: [
						makeCommunity({
							loops: [makeLoop({ access: [{ action_id: 4, access_type_id: 7 }] })],
						}),
					],
				},
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Visible to community members only')).toBeInTheDocument();
			});
		});

		it('shows "Visible to Group Members only" for other access combinations', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: {
					loops: [
						makeCommunity({
							loops: [makeLoop({ access: [{ action_id: 1, access_type_id: 1 }] })],
						}),
					],
				},
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Visible to Group Members only')).toBeInTheDocument();
			});
		});
	});

	// ─── Search filter ────────────────────────────────────────────────────────
	describe('Search filter', () => {
		it('filters communities by name when user types in search', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: {
					loops: [
						makeCommunity({ community_id: 'com-1', name: 'Alpha Community' }),
						makeCommunity({
							community_id: 'com-2',
							name: 'Beta Community',
							handle: 'beta-community',
						}),
					],
				},
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Alpha Community')).toBeInTheDocument();
			});
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'Alpha' },
			});
			await waitFor(() => {
				expect(screen.getByText('Alpha Community')).toBeInTheDocument();
				expect(screen.queryByText('Beta Community')).not.toBeInTheDocument();
			});
		});

		it('filters by loop name', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				data: {
					loops: [
						makeCommunity({
							community_id: 'com-1',
							name: 'Alpha Community',
							loops: [makeLoop({ name: 'Alpha Loop' })],
						}),
						makeCommunity({
							community_id: 'com-2',
							name: 'Beta Community',
							handle: 'beta-community',
							loops: [makeLoop({ name: 'Beta Loop' })],
						}),
					],
				},
			});
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Alpha Loop')).toBeInTheDocument();
			});
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'Beta Loop' },
			});
			await waitFor(() => {
				expect(screen.queryByText('Alpha Loop')).not.toBeInTheDocument();
				expect(screen.getByText('Beta Loop')).toBeInTheDocument();
			});
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getLoopsByUser with user_created_loop=true for user_created_loop listType', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} listType='user_created_loop' />);
			});
			await waitFor(() => {
				expect(mockGetLoopsByUser).toHaveBeenCalledWith(
					expect.objectContaining({
						user_id: 'user-1',
						user_created_loop: true,
					}),
				);
			});
		});

		it('calls getLoopsByUser with user_joined_loop=true for user_joined_loop listType', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} listType='user_joined_loop' />);
			});
			await waitFor(() => {
				expect(mockGetLoopsByUser).toHaveBeenCalledWith(
					expect.objectContaining({
						user_id: 'user-1',
						user_joined_loop: true,
					}),
				);
			});
		});

		it('does not call API when userId is null', async () => {
			await act(async () => {
				render(<LoopCreatedModal {...defaultProps} userId={null} />);
			});
			expect(mockGetLoopsByUser).not.toHaveBeenCalled();
		});
	});
});
