import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AddCommunityMemberModal from '../AddCommunityMemberModal';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	bccCbMemberInviteAPI: vi.fn(),
	getCommunitiesAPI: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	onImageError: vi.fn(),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(() => ({ track: vi.fn() })),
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

vi.mock('@assets/images/community-placeholder.png', () => ({
	__esModule: true,
	default: 'community-placeholder.png',
}));

vi.mock('@assets/icons/ic-earth', () => ({
	__esModule: true,
	IcEarth: ({ className }: { className?: string }) => (
		<span data-testid='ic-earth' className={className} />
	),
}));

// ─── Modal configs mock ───────────────────────────────────────────────────────
vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		discardCommunitySelected: {
			title: 'Discard changes?',
			message: 'Are you sure?',
		},
	},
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
		className,
	}: {
		children?: React.ReactNode;
		setOpen?: (v: boolean) => void;
		className?: string;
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
	OffCanvasBody: ({
		children,
		className,
	}: {
		children?: React.ReactNode;
		className?: string;
	}) => <div data-testid='off-canvas-body'>{children}</div>,
	OffCanvasTitle: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
		<div data-testid='off-canvas-title'>{children}</div>
	),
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
		type?: string;
		className?: string;
	}) => (
		<button data-testid={`button-${children}`} disabled={isDisable} onClick={onClick}>
			{children}
		</button>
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
		onClick,
		size,
		color,
	}: {
		icon: string;
		className?: string;
		size?: string;
		color?: string;
		onClick?: () => void;
		forceFamily?: string;
	}) => (
		<span data-testid={`icon-${icon}`} onClick={onClick}>
			{icon}
		</span>
	),
}));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({
		src,
	}: {
		src: string;
		size?: number;
		placeholder?: string;
		color?: string;
		onError?: any;
	}) => <img data-testid='avatar' src={src} alt='avatar' />,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color }: { color?: string }) => <div data-testid='spinner' />,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: () => <div data-testid='no-results'>No results</div>,
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onClose,
		onProceed,
	}: {
		isOpen: boolean;
		config: any;
		onClose: () => void;
		onProceed?: () => void;
	}) =>
		isOpen ? (
			<div data-testid='discard-modal'>
				<button data-testid='discard-confirm' onClick={onProceed}>
					Discard
				</button>
				<button data-testid='discard-cancel' onClick={onClose}>
					Cancel
				</button>
			</div>
		) : null,
}));

// ─── UserInvitation mock ──────────────────────────────────────────────────────
let capturedUserInvitationProps: any = null;

vi.mock('@components/UserInvitation', () => ({
	__esModule: true,
	default: (props: any) => {
		capturedUserInvitationProps = props;
		return (
			<div data-testid='user-invitation'>
				{props.reactNodes?.headerChildren}
				{props.reactNodes?.cancelChildren}
				<span data-testid='workflow-name'>{props.workflowName}</span>
				<button data-testid='trigger-on-success' onClick={() => props.onSuccess?.()}>
					Success
				</button>
				<button data-testid='trigger-reset' onClick={() => props.resetPage?.()}>
					Reset
				</button>
			</div>
		);
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getCommunitiesAPI } from '@lib/api/onbordingstep';

const mockGetCommunitiesAPI = getCommunitiesAPI as ReturnType<typeof vi.fn>;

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
	no_of_loops: 5,
	no_of_videos: 10,
	type: 1,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AddCommunityMemberModal', () => {
	const mockSetIsOpenAddCM = vi.fn();
	const mockResetPage = vi.fn();

	const defaultProps = {
		isOpenAddCM: true,
		setIsOpenAddCM: mockSetIsOpenAddCM,
		resetPage: mockResetPage,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedUserInvitationProps = null;
		// Mock IntersectionObserver as a proper constructor
		class MockIntersectionObserver {
			observe = vi.fn();
			disconnect = vi.fn();
			unobserve = vi.fn();
			constructor(_cb: IntersectionObserverCallback) {}
		}
		vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
		mockGetCommunitiesAPI.mockResolvedValue({
			code: 200,
			data: { communities: [] },
		});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders off-canvas when isOpenAddCM is true', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			expect(screen.getByTestId('off-canvas')).toBeInTheDocument();
		});

		it('does not render when isOpenAddCM is false', () => {
			render(<AddCommunityMemberModal {...defaultProps} isOpenAddCM={false} />);
			expect(screen.queryByTestId('off-canvas')).not.toBeInTheDocument();
		});

		it('renders "Select Community" title on initial step', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			expect(screen.getByText('Select Community')).toBeInTheDocument();
		});

		it('renders search input on initial step', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while communities are loading', () => {
			mockGetCommunitiesAPI.mockImplementation(() => new Promise(() => {}));
			render(<AddCommunityMemberModal {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows no-results when communities list is empty', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});

	// ─── Communities list ─────────────────────────────────────────────────────
	describe('Communities list', () => {
		it('renders community name when communities are loaded', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Community')).toBeInTheDocument();
			});
		});

		it('renders community handle with @ prefix', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('@test-community')).toBeInTheDocument();
			});
		});

		it('renders "Public" badge for type 1 community', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity({ type: 1 })] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Public')).toBeInTheDocument();
			});
		});

		it('renders "Private" badge for type 2 community', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity({ type: 2 })] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Private')).toBeInTheDocument();
			});
		});
	});

	// ─── Community selection ──────────────────────────────────────────────────
	describe('Community selection', () => {
		it('selects a community when clicked', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			// After selection CheckCircleFilled icon should appear
			await waitFor(() => {
				expect(screen.getByTestId('icon-CheckCircleFilled')).toBeInTheDocument();
			});
		});

		it('deselects a community when clicked again', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			const communityCard = screen.getByText('Test Community').closest('div[class]')!;
			fireEvent.click(communityCard);
			fireEvent.click(communityCard);
			await waitFor(() => {
				expect(screen.queryByTestId('icon-CheckCircleFilled')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Next button ──────────────────────────────────────────────────────────
	describe('Next button', () => {
		it('Next button is disabled when no communities selected', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			expect(screen.getByTestId('button-Next')).toBeDisabled();
		});

		it('Next button becomes enabled after selecting a community', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			await waitFor(() => {
				expect(screen.getByTestId('button-Next')).not.toBeDisabled();
			});
		});

		it('advances to UserInvitation step when Next is clicked with a selection', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => {
				expect(screen.getByTestId('user-invitation')).toBeInTheDocument();
			});
		});
	});

	// ─── Discard modal ────────────────────────────────────────────────────────
	describe('Discard modal', () => {
		const navigateToInvitationStep = async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => expect(screen.getByTestId('user-invitation')).toBeInTheDocument());
		};

		it('reactNodes.cancelChildren is defined in UserInvitation step', async () => {
			await navigateToInvitationStep();
			expect(capturedUserInvitationProps?.reactNodes?.cancelChildren).toBeDefined();
		});

		it('shows discard modal when Cancel button is clicked in UserInvitation step', async () => {
			await navigateToInvitationStep();
			fireEvent.click(screen.getByTestId('button-Cancel'));
			await waitFor(() => {
				expect(screen.getByTestId('discard-modal')).toBeInTheDocument();
			});
		});

		it('closes discard modal without closing main when Cancel in discard is clicked', async () => {
			await navigateToInvitationStep();
			fireEvent.click(screen.getByTestId('button-Cancel'));
			await waitFor(() => expect(screen.getByTestId('discard-modal')).toBeInTheDocument());
			fireEvent.click(screen.getByTestId('discard-cancel'));
			expect(mockSetIsOpenAddCM).not.toHaveBeenCalled();
		});

		it('closes main modal when Discard is confirmed', async () => {
			await navigateToInvitationStep();
			fireEvent.click(screen.getByTestId('button-Cancel'));
			await waitFor(() => expect(screen.getByTestId('discard-modal')).toBeInTheDocument());
			fireEvent.click(screen.getByTestId('discard-confirm'));
			expect(mockSetIsOpenAddCM).toHaveBeenCalledWith(false);
		});
	});

	// ─── UserInvitation props ─────────────────────────────────────────────────
	describe('UserInvitation props', () => {
		it('passes workflowName "added-as-community-member" for single community', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() =>
				expect(screen.getByTestId('workflow-name').textContent).toBe(
					'added-as-community-member',
				),
			);
		});

		it('passes workflowName "added-as-member-to-multiple-communities" for multiple communities', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: {
					communities: [
						makeCommunity({ community_id: 'com-1', name: 'Community One' }),
						makeCommunity({
							community_id: 'com-2',
							name: 'Community Two',
							handle: 'community-two',
						}),
					],
				},
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getAllByText(/Community/)).toBeDefined());
			// Select both communities
			const cards = screen.getAllByTestId('avatar');
			fireEvent.click(cards[0].closest('div[class]')!);
			fireEvent.click(cards[1].closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() =>
				expect(screen.getByTestId('workflow-name').textContent).toBe(
					'added-as-member-to-multiple-communities',
				),
			);
		});

		it('passes correct fileUploadConfig', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => expect(screen.getByTestId('user-invitation')).toBeInTheDocument());
			expect(capturedUserInvitationProps?.fileUploadConfig).toEqual({
				maxFileSize: 50,
				uploadPath: 'uploads/brands/community_members_invitation/',
				types: ['csv'],
			});
		});
	});

	// ─── onSuccess callback ───────────────────────────────────────────────────
	describe('onSuccess callback', () => {
		it('calls setIsOpenAddCM(false) when UserInvitation onSuccess fires', async () => {
			mockGetCommunitiesAPI.mockResolvedValue({
				code: 200,
				data: { communities: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => expect(screen.getByText('Test Community')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Community').closest('div[class]')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => expect(screen.getByTestId('user-invitation')).toBeInTheDocument());
			fireEvent.click(screen.getByTestId('trigger-on-success'));
			expect(mockSetIsOpenAddCM).toHaveBeenCalledWith(false);
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getCommunitiesAPI when modal opens', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(mockGetCommunitiesAPI).toHaveBeenCalled();
			});
		});

		it('calls getCommunitiesAPI with page_no=1 on initial load', async () => {
			await act(async () => {
				render(<AddCommunityMemberModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(mockGetCommunitiesAPI).toHaveBeenCalledWith(
					expect.objectContaining({ page_no: 1 }),
				);
			});
		});
	});
});
