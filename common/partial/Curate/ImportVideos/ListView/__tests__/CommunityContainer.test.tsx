import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CurateCommunityView from '../CommunityContainer';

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

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: (type: string, slug: string) => `https://share.example.com/${type}/${slug}`,
}));

// ─── Asset mock ───────────────────────────────────────────────────────────────
vi.mock('@assets/img/personalization.png', () => ({
	__esModule: true,
	default: '/personalization.png',
}));

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src }: { src?: string }) => <img data-testid='avatar' src={src} alt='' />,
}));

vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='card'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
		<button onClick={onClick}>{children}</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, onClick }: { icon?: string; onClick?: () => void }) => (
		<span data-testid={`icon-${icon}`} onClick={onClick} />
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/ClipboardCopyIcon', () => ({
	__esModule: true,
	default: ({ content }: { content?: string }) => (
		<span data-testid='clipboard-copy-icon' data-content={content} />
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@common/partial/OnboardSteps/BuildCommunities/CustomClips', () => ({
	__esModule: true,
	default: ({ type }: { type?: string }) => <div data-testid='custom-clips' data-type={type} />,
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: () => <div data-testid='no-results' />,
}));

vi.mock('@common/partial/Engage/Activity/ImportStatusAlertMessages', () => ({
	__esModule: true,
	default: () => <div data-testid='import-status-alerts' />,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../GroupContainer', () => ({
	__esModule: true,
	default: ({ group }: { group: any }) => (
		<div data-testid='group-container' data-group-id={group.id} />
	),
}));

vi.mock('../../../../../../context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: vi.fn(),
}));

vi.mock('../../../ViewPostDetails/UpdateCommunityDrawer', () => ({
	__esModule: true,
	default: () => <div data-testid='update-community-drawer' />,
}));

vi.mock('../CommunityListHeader', () => ({
	__esModule: true,
	CommunityListHeader: ({ currentCommunityId }: { currentCommunityId: string }) => (
		<div data-testid='community-list-header' data-community-id={currentCommunityId} />
	),
}));

vi.mock('../../../ViewPostDetails/UpdateGroupDrawer', () => ({
	__esModule: true,
	default: ({ groupId }: { groupId: string }) => (
		<div data-testid='update-group-drawer' data-group-id={groupId} />
	),
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
vi.mock('../../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

vi.mock('../../helpers', () => ({
	__esModule: true,
	isFilterApplied: vi.fn(),
}));

import { useModal } from '../../../../../../context/modalHandlerContext';
import { useCurateActivity } from '../../../Context/Activity';
import { isFilterApplied } from '../../helpers';

const mockUseModal = useModal as ReturnType<typeof vi.fn>;
const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockIsFilterApplied = isFilterApplied as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockOpenModal = vi.fn();
const mockSetCommunityDetails = vi.fn();

const makeLoop = (id: string) => ({ id, name: `Loop ${id}` });

const makeCommunityDetails = (overrides: Record<string, any> = {}) => ({
	id: 'com-1',
	name: 'Test Community',
	handle: 'testcommunity',
	description: 'A test community',
	slug: 'test-community',
	profile_image: '',
	is_new: false,
	type: 1,
	loops: [makeLoop('loop-1'), makeLoop('loop-2')],
	...overrides,
});

const importStatusData = {} as any;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CurateCommunityView', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseModal.mockReturnValue({ openModal: mockOpenModal });
		mockIsFilterApplied.mockReturnValue(false);
		mockUseCurateActivity.mockReturnValue({
			filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
			setCommunityDetails: mockSetCommunityDetails,
			communityDetails: makeCommunityDetails(),
			fetchingCommunityDetails: false,
		});
	});

	// ─── Loading state ───────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner when isFetchingDetails is true', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: null,
				fetchingCommunityDetails: true,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not show community info when loading', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: null,
				fetchingCommunityDetails: true,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByText('Test Community')).not.toBeInTheDocument();
		});
	});

	// ─── No community details + filter applied ───────────────────────────────────
	describe('No community details with filter applied', () => {
		beforeEach(() => {
			mockIsFilterApplied.mockReturnValue(true);
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'approved', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: null,
				fetchingCommunityDetails: false,
			});
		});

		it('shows NoResultsState when filter is applied and no community details', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('no-results')).toBeInTheDocument();
		});

		it('shows CommunityListHeader alongside NoResultsState', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('community-list-header')).toBeInTheDocument();
		});

		it('does not show personalization image when filter is applied', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByAltText('Personalization')).not.toBeInTheDocument();
		});
	});

	// ─── No community details, no filter ────────────────────────────────────────
	describe('No community details without filter', () => {
		beforeEach(() => {
			mockIsFilterApplied.mockReturnValue(false);
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'pending', communityId: '' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: null,
				fetchingCommunityDetails: false,
			});
		});

		it('shows personalization image when no community details and no filter', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByAltText('Personalization')).toBeInTheDocument();
		});

		it('does not show NoResultsState when filter is not applied', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
		});
	});

	// ─── Community details present ───────────────────────────────────────────────
	describe('Community details present', () => {
		it('renders community name', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByText('Test Community')).toBeInTheDocument();
		});

		it('renders community handle', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByText('@testcommunity')).toBeInTheDocument();
		});

		it('renders community description', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByText('A test community')).toBeInTheDocument();
		});

		it('renders CommunityListHeader with correct communityId', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('community-list-header')).toHaveAttribute(
				'data-community-id',
				'com-1',
			);
		});

		it('renders a GroupContainer for each loop', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getAllByTestId('group-container')).toHaveLength(2);
		});

		it('renders the "Create a new Group" button', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByText('Create a new Group')).toBeInTheDocument();
		});

		it('does NOT show personalization image when community details exist', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByAltText('Personalization')).not.toBeInTheDocument();
		});
	});

	// ─── Edit vs ClipboardCopyIcon (pending vs non-pending) ─────────────────────
	describe('Edit icon vs ClipboardCopyIcon based on statusFilter', () => {
		it('shows Edit icon when statusFilter is "pending"', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('icon-Edit')).toBeInTheDocument();
		});

		it('does NOT show ClipboardCopyIcon when statusFilter is "pending"', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('clipboard-copy-icon')).not.toBeInTheDocument();
		});

		it('shows ClipboardCopyIcon when statusFilter is "approved"', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'approved', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: makeCommunityDetails(),
				fetchingCommunityDetails: false,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('clipboard-copy-icon')).toBeInTheDocument();
		});

		it('does NOT show Edit icon when statusFilter is "approved"', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'approved', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: makeCommunityDetails(),
				fetchingCommunityDetails: false,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
		});

		it('calls openModal("update-community") when Edit icon is clicked', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			fireEvent.click(screen.getByTestId('icon-Edit'));
			expect(mockOpenModal).toHaveBeenCalledWith('update-community');
		});
	});

	// ─── AI icon (is_new community) ──────────────────────────────────────────────
	describe('AI Generated community icon', () => {
		it('shows AutoFixHigh icon when community is_new is true', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: makeCommunityDetails({ is_new: true }),
				fetchingCommunityDetails: false,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('icon-AutoFixHigh')).toBeInTheDocument();
		});

		it('does NOT show AutoFixHigh icon when community is_new is false', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('icon-AutoFixHigh')).not.toBeInTheDocument();
		});
	});

	// ─── Processing status alert ──────────────────────────────────────────────────
	describe('ImportStatusAlertMessages when processing', () => {
		it('shows ImportStatusAlertMessages when statusFilter is "processing"', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'processing', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: makeCommunityDetails(),
				fetchingCommunityDetails: false,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('import-status-alerts')).toBeInTheDocument();
		});

		it('does NOT show ImportStatusAlertMessages when statusFilter is "pending"', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('import-status-alerts')).not.toBeInTheDocument();
		});
	});

	// ─── CustomClips visibility ───────────────────────────────────────────────────
	describe('CustomClips for public community', () => {
		it('shows CustomClips with type "public" when community type is 1', () => {
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.getByTestId('custom-clips')).toHaveAttribute('data-type', 'public');
		});

		it('does NOT show CustomClips when community type is not 1', () => {
			mockUseCurateActivity.mockReturnValue({
				filterConfig: { statusFilter: 'pending', communityId: 'com-1' },
				setCommunityDetails: mockSetCommunityDetails,
				communityDetails: makeCommunityDetails({ type: 2 }),
				fetchingCommunityDetails: false,
			});
			render(<CurateCommunityView importStatusData={importStatusData} />);
			expect(screen.queryByTestId('custom-clips')).not.toBeInTheDocument();
		});
	});
});
