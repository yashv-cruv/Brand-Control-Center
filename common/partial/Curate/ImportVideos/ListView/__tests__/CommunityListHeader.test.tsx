import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { CommunityListHeader } from '../CommunityListHeader';

// ─── react-jss mock ───────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({}),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: (type: string) => `/default-${type}.png`,
	onImageError: vi.fn(),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src }: { src?: string }) => <img data-testid='avatar' src={src} alt='' />,
}));

// ─── Button mock ──────────────────────────────────────────────────────────────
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
	}) => (
		<button onClick={onClick} disabled={!!isDisable} data-icon={icon}>
			{children}
		</button>
	),
}));

// ─── Dropdown mocks ───────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
	DropdownItem: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
		<div data-testid='dropdown-item' onClick={onClick}>
			{children}
		</div>
	),
}));

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon?: string }) => <span data-testid={`icon-${icon}`} />,
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(),
}));

// ─── Modal context mock ───────────────────────────────────────────────────────
vi.mock('../../../../../../context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: vi.fn(),
}));

// ─── Activity context mock ────────────────────────────────────────────────────
vi.mock('../../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

// ─── Context helpers mock ─────────────────────────────────────────────────────
vi.mock('../../../Context/Activity/helpers', () => ({
	__esModule: true,
	fetchCommunityDetails: vi.fn(),
}));

// ─── Filter helpers mock ──────────────────────────────────────────────────────
vi.mock('../../helpers', () => ({
	__esModule: true,
	getFilterStatusForEvent: vi.fn(() => 'pending'),
}));

import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useModal } from '../../../../../../context/modalHandlerContext';
import { useCurateActivity } from '../../../Context/Activity';
import { fetchCommunityDetails } from '../../../Context/Activity/helpers';

const mockUseRudderEvents = useRudderEvents as ReturnType<typeof vi.fn>;
const mockUseModal = useModal as ReturnType<typeof vi.fn>;
const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockFetchCommunityDetails = fetchCommunityDetails as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockTrack = vi.fn();
const mockOpenModal = vi.fn();
const mockSetFilterConfig = vi.fn();
const mockSetCommunityDetails = vi.fn();
const mockNavigateCommunity = vi.fn();
const mockSetSelectedVideos = vi.fn();

const makeCommunity = (id: string, name: string) => ({
	id,
	name,
	handle: name.toLowerCase(),
	profile_image: '',
	destination_brand: { logo: '', name: 'BrandCo' },
});

const threeComms = [
	makeCommunity('com-1', 'Alpha'),
	makeCommunity('com-2', 'Beta'),
	makeCommunity('com-3', 'Gamma'),
];

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityListHeader', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseRudderEvents.mockReturnValue({ track: mockTrack });
		mockUseModal.mockReturnValue({ openModal: mockOpenModal });
		mockFetchCommunityDetails.mockResolvedValue({ id: 'com-2', name: 'Beta' });
		mockUseCurateActivity.mockReturnValue({
			communities: threeComms,
			filterConfig: { statusFilter: 'pending', communityId: 'com-2' },
			setFilterConfig: mockSetFilterConfig,
			setCommunityDetails: mockSetCommunityDetails,
			navigateCommunity: mockNavigateCommunity,
			setSelectedVideos: mockSetSelectedVideos,
		});
	});

	// ─── Label and count ────────────────────────────────────────────────────────
	describe('Communities label and count display', () => {
		it('renders "Communities" label', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(screen.getByText('Communities')).toBeInTheDocument();
		});

		it('shows correct "Showing X of Y communities" for middle community', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(screen.getByText('Showing 2 of 3 communities')).toBeInTheDocument();
		});

		it('shows "Showing 1 of 3 communities" for first community', () => {
			render(<CommunityListHeader currentCommunityId='com-1' />);
			expect(screen.getByText('Showing 1 of 3 communities')).toBeInTheDocument();
		});

		it('shows "Showing 3 of 3 communities" for last community', () => {
			render(<CommunityListHeader currentCommunityId='com-3' />);
			expect(screen.getByText('Showing 3 of 3 communities')).toBeInTheDocument();
		});
	});

	// ─── Navigation buttons ─────────────────────────────────────────────────────
	describe('Prev / Next navigation buttons', () => {
		const getPrevBtn = () =>
			screen
				.getAllByRole('button')
				.find((b) => b.getAttribute('data-icon') === 'ArrowBackFilled');
		const getNextBtn = () =>
			screen
				.getAllByRole('button')
				.find((b) => b.getAttribute('data-icon') === 'ArrowForwardFilled');

		it('disables Prev button when first community is active', () => {
			render(<CommunityListHeader currentCommunityId='com-1' />);
			expect(getPrevBtn()).toBeDisabled();
		});

		it('disables Next button when last community is active', () => {
			render(<CommunityListHeader currentCommunityId='com-3' />);
			expect(getNextBtn()).toBeDisabled();
		});

		it('enables Prev button when not on first community', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(getPrevBtn()).not.toBeDisabled();
		});

		it('enables Next button when not on last community', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(getNextBtn()).not.toBeDisabled();
		});

		it('calls navigateCommunity("previous") when Prev button is clicked', () => {
			mockNavigateCommunity.mockReturnValue('com-1');
			render(<CommunityListHeader currentCommunityId='com-2' />);
			fireEvent.click(getPrevBtn()!);
			expect(mockNavigateCommunity).toHaveBeenCalledWith('previous');
		});

		it('calls navigateCommunity("next") when Next button is clicked', () => {
			mockNavigateCommunity.mockReturnValue('com-3');
			render(<CommunityListHeader currentCommunityId='com-2' />);
			fireEvent.click(getNextBtn()!);
			expect(mockNavigateCommunity).toHaveBeenCalledWith('next');
		});

		it('calls setSelectedVideos({}) when navigating to previous', () => {
			mockNavigateCommunity.mockReturnValue('com-1');
			render(<CommunityListHeader currentCommunityId='com-2' />);
			fireEvent.click(getPrevBtn()!);
			expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
		});

		it('calls setSelectedVideos({}) when navigating to next', () => {
			mockNavigateCommunity.mockReturnValue('com-3');
			render(<CommunityListHeader currentCommunityId='com-2' />);
			fireEvent.click(getNextBtn()!);
			expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
		});
	});

	// ─── Dropdown community items ────────────────────────────────────────────────
	describe('Community dropdown items', () => {
		it('renders a dropdown item for each community', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			// 3 community items + 1 "Create a new Community" button in menu
			const items = screen.getAllByTestId('dropdown-item');
			expect(items.length).toBeGreaterThanOrEqual(3);
		});

		it('renders community names in the dropdown', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(screen.getByText('Alpha')).toBeInTheDocument();
			expect(screen.getByText('Beta')).toBeInTheDocument();
			expect(screen.getByText('Gamma')).toBeInTheDocument();
		});

		it('calls setSelectedVideos({}) when a different community is clicked', () => {
			mockUseCurateActivity.mockReturnValue({
				communities: threeComms,
				filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
				setFilterConfig: mockSetFilterConfig,
				setCommunityDetails: mockSetCommunityDetails,
				navigateCommunity: mockNavigateCommunity,
				setSelectedVideos: mockSetSelectedVideos,
			});
			render(<CommunityListHeader currentCommunityId='com-1' />);
			fireEvent.click(screen.getAllByTestId('dropdown-item')[1]);
			expect(mockSetSelectedVideos).toHaveBeenCalledWith({});
		});

		it('does NOT call setFilterConfig when same community is clicked again', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			// Click the currently active community (com-2, second item)
			fireEvent.click(screen.getAllByTestId('dropdown-item')[1]);
			expect(mockSetFilterConfig).not.toHaveBeenCalled();
		});
	});

	// ─── Create new Community button ─────────────────────────────────────────────
	describe('Create a new Community button', () => {
		it('renders "Create a new Community" text', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			expect(screen.getByText('Create a new Community')).toBeInTheDocument();
		});

		it('calls openModal("community") when the create button is clicked', () => {
			render(<CommunityListHeader currentCommunityId='com-2' />);
			fireEvent.click(screen.getByText('Create a new Community'));
			expect(mockOpenModal).toHaveBeenCalledWith('community');
		});
	});
});
