import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AddLoopCollaboratorModal from '../AddLoopCollabratorModal';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/brand', () => ({
	__esModule: true,
	getLoopsByUser: vi.fn(),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	bccCbCollaboratorInviteAPI: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	onImageError: vi.fn(),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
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

// ─── UserInvitation mock ──────────────────────────────────────────────────────
let capturedUserInvitationProps: any = null;

vi.mock('@components/UserInvitation', () => ({
	__esModule: true,
	default: (props: any) => {
		capturedUserInvitationProps = props;
		return (
			<div data-testid='user-invitation'>
				<span data-testid='workflow-name'>{props.workflowName}</span>
				<button data-testid='trigger-on-success' onClick={() => props.onSuccess?.()}>
					Success
				</button>
			</div>
		);
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getLoopsByUser } from '@lib/api/brand';

const mockGetLoopsByUser = getLoopsByUser as ReturnType<typeof vi.fn>;

const makeLoop = (overrides: Partial<any> = {}) => ({
	loop_id: 'loop-1',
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
describe('AddLoopCollaboratorModal', () => {
	const mockSetIsOpenAddLC = vi.fn();
	const mockResetPage = vi.fn();

	const defaultProps = {
		isOpenAddLC: true,
		setIsOpenAddLC: mockSetIsOpenAddLC,
		resetPage: mockResetPage,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedUserInvitationProps = null;
		mockGetLoopsByUser.mockResolvedValue({
			code: 200,
			data: { loops: [] },
		});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders off-canvas when isOpenAddLC is true', async () => {
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			expect(screen.getByTestId('off-canvas')).toBeInTheDocument();
		});

		it('does not render when isOpenAddLC is false', () => {
			render(<AddLoopCollaboratorModal {...defaultProps} isOpenAddLC={false} />);
			expect(screen.queryByTestId('off-canvas')).not.toBeInTheDocument();
		});

		it('renders "Select Groups" title on initial step', async () => {
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			expect(screen.getByText('Select Groups')).toBeInTheDocument();
		});

		it('renders search input on SELECT_LOOP step', async () => {
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			expect(screen.getByTestId('search-input')).toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while loading loops', () => {
			mockGetLoopsByUser.mockImplementation(() => new Promise(() => {}));
			render(<AddLoopCollaboratorModal {...defaultProps} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows no-results when loop list is empty', async () => {
			mockGetLoopsByUser.mockResolvedValue({ code: 200, data: { loops: [] } });
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});
	});

	// ─── Loops list ───────────────────────────────────────────────────────────
	describe('Loops list', () => {
		it('renders community with loops when data is loaded', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Community')).toBeInTheDocument();
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
		});

		it('renders community handle with @ prefix', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('@test-community')).toBeInTheDocument();
			});
		});
	});

	// ─── Next button ──────────────────────────────────────────────────────────
	describe('Next button', () => {
		it('Next button is disabled when no loops are selected', async () => {
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Next')).toBeDisabled();
			});
		});

		it('Next button becomes enabled when a loop is selected', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
			// Click the loop item
			fireEvent.click(screen.getByText('Test Loop').closest('li')!);
			await waitFor(() => {
				expect(screen.getByTestId('button-Next')).not.toBeDisabled();
			});
		});

		it('advances to USER_INVITATION step when Next is clicked with selection', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
			fireEvent.click(screen.getByText('Test Loop').closest('li')!);
			await waitFor(() => {
				expect(screen.getByTestId('button-Next')).not.toBeDisabled();
			});
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => {
				expect(screen.getByTestId('user-invitation')).toBeInTheDocument();
			});
		});
	});

	// ─── Loop selection ───────────────────────────────────────────────────────
	describe('Loop selection', () => {
		it('selects a loop when clicked', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
			fireEvent.click(screen.getByText('Test Loop').closest('li')!);
			// After selection CheckCircleFilled icon should appear
			await waitFor(() => {
				expect(screen.getByTestId('icon-CheckCircleFilled')).toBeInTheDocument();
			});
		});

		it('deselects a loop when clicked again', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(screen.getByText('Test Loop')).toBeInTheDocument();
			});
			const loopItem = screen.getByText('Test Loop').closest('li')!;
			fireEvent.click(loopItem);
			fireEvent.click(loopItem);
			await waitFor(() => {
				expect(screen.queryByTestId('icon-CheckCircleFilled')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Search ───────────────────────────────────────────────────────────────
	describe('Search', () => {
		it('filters loops by community name when user types', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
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
				render(<AddLoopCollaboratorModal {...defaultProps} />);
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
	});

	// ─── onSuccess callback ───────────────────────────────────────────────────
	describe('onSuccess callback', () => {
		it('calls setIsOpenAddLC(false) when UserInvitation onSuccess fires', async () => {
			mockGetLoopsByUser.mockResolvedValue({
				code: 200,
				data: { loops: [makeCommunity()] },
			});
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			// Navigate to invitation step
			await waitFor(() => expect(screen.getByText('Test Loop')).toBeInTheDocument());
			fireEvent.click(screen.getByText('Test Loop').closest('li')!);
			fireEvent.click(screen.getByTestId('button-Next'));
			await waitFor(() => expect(screen.getByTestId('user-invitation')).toBeInTheDocument());
			fireEvent.click(screen.getByTestId('trigger-on-success'));
			expect(mockSetIsOpenAddLC).toHaveBeenCalledWith(false);
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls getLoopsByUser when modal opens', async () => {
			await act(async () => {
				render(<AddLoopCollaboratorModal {...defaultProps} />);
			});
			await waitFor(() => {
				expect(mockGetLoopsByUser).toHaveBeenCalled();
			});
		});

		it('does not call getLoopsByUser when modal is closed', () => {
			render(<AddLoopCollaboratorModal {...defaultProps} isOpenAddLC={false} />);
			expect(mockGetLoopsByUser).not.toHaveBeenCalled();
		});
	});
});
