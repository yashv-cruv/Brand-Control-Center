import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityInfo from '../CommunityInfo';

// ─── JSS mock ─────────────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({
		bannerImg: 'banner-img',
		communityLogo: 'community-logo',
		brandDetailsContainer: 'brand-details',
	}),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.png'),
	onImageError: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/handleQueryParam', () => ({
	__esModule: true,
	updateQueryParams: vi.fn(),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: vi.fn((url: string) => url),
}));

vi.mock('@common/partial/PermissionsTable/helper', () => ({
	__esModule: true,
	capitalizeFirstLetter: vi.fn((s: string) => s.charAt(0).toUpperCase() + s.slice(1)),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	deleteCommunityAPI: vi.fn(),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteCommunity: { title: 'Delete Community', message: 'Delete this community?' },
	},
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockReplace = vi.fn();

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({ replace: mockReplace }),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				communities: { path: 'manage/communities' },
			},
		},
	},
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockDeleteCommunity = vi.fn();

let mockCommunity: any = {
	community_id: 'com-1',
	name: 'Test Community',
	type: 1,
	share_url: 'https://share.example.com/test',
	banner: 'https://example.com/banner.jpg',
	dp: 'https://example.com/dp.jpg',
	description: 'A test community description',
	brand: { name: 'Test Brand', logo: 'https://example.com/brand-logo.jpg' },
};

let mockStats: any = { groups: 3, members: 50 };

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		community: mockCommunity,
		stats: mockStats,
		deleteCommunity: mockDeleteCommunity,
	})),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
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
		isOutline?: boolean;
		rounded?: number;
		className?: string;
	}) => {
		const label = Array.isArray(children)
			? children
					.filter((c) => typeof c === 'string')
					.join('')
					.trim() ||
				(icon ?? 'icon-btn')
			: typeof children === 'string'
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button data-testid={`button-${label}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardLabel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardTitle: ({ children, tag }: { children: React.ReactNode; tag?: string }) => (
		<span>{children}</span>
	),
	CardSubTitle: ({ children, tag }: { children: React.ReactNode; tag?: string }) => (
		<span>{children}</span>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode; direction?: string }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children: React.ReactNode; hasIcon?: boolean }) => (
		<div>{children}</div>
	),
	DropdownMenu: ({
		children,
	}: {
		children: React.ReactNode;
		isAlignmentEnd?: boolean;
		className?: string;
	}) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
let capturedDeleteOnProceed: ((id: any) => void) | null = null;
let capturedDeleteOnClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		items,
		isLoading,
		onClose,
		onProceed,
	}: {
		isOpen: boolean;
		config: any;
		items: any;
		isLoading: boolean;
		onClose: () => void;
		onProceed: (id: any) => void;
	}) => {
		capturedDeleteOnProceed = onProceed;
		capturedDeleteOnClose = onClose;
		return isOpen ? (
			<div data-testid='delete-modal'>
				<button data-testid='delete-confirm' onClick={() => onProceed(items?.id)}>
					Confirm
				</button>
				<button data-testid='delete-close' onClick={onClose}>
					Close
				</button>
				{isLoading && <span data-testid='delete-loading' />}
			</div>
		) : null;
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteCommunityAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockDeleteCommunityAPI = deleteCommunityAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockClipboardCopy = vi.fn();

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityInfo', () => {
	const defaultProps = {
		activeTab: 'Details',
		setActiveTab: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedDeleteOnProceed = null;
		capturedDeleteOnClose = null;
		mockCommunity = {
			community_id: 'com-1',
			name: 'Test Community',
			type: 1,
			share_url: 'https://share.example.com/test',
			banner: 'https://example.com/banner.jpg',
			dp: 'https://example.com/dp.jpg',
			description: 'A test community description',
			brand: { name: 'Test Brand', logo: 'https://example.com/brand-logo.jpg' },
		};
		mockStats = { groups: 3, members: 50 };
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Community info display ───────────────────────────────────────────────
	describe('Community info display', () => {
		it('shows community name', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('Test Community')).toBeInTheDocument();
		});

		it('shows "Public" for type 1', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('Public')).toBeInTheDocument();
		});

		it('shows "Private" for type 2', () => {
			mockCommunity = { ...mockCommunity, type: 2 };
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('Private')).toBeInTheDocument();
		});

		it('shows brand name', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('Test Brand')).toBeInTheDocument();
		});

		it('shows community description', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('A test community description')).toBeInTheDocument();
		});

		it('shows stats labels and counts', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByText('3')).toBeInTheDocument();
			expect(screen.getByText('50')).toBeInTheDocument();
		});
	});

	// ─── Tab rendering ────────────────────────────────────────────────────────
	describe('Tab rendering', () => {
		it('shows Details tab', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByTestId('button-Details')).toBeInTheDocument();
		});

		it('shows General tab', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByTestId('button-General')).toBeInTheDocument();
		});

		it('shows Groups tab when user has groups view permission', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByTestId('button-Groups (3)')).toBeInTheDocument();
		});

		it('hides Groups tab without groups view permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'groups' ? false : true,
			);
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.queryByTestId('button-Groups (3)')).not.toBeInTheDocument();
		});

		it('shows Members tab when user has community_members view permission', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByTestId('button-Members (50)')).toBeInTheDocument();
		});

		it('hides Members tab without community_members view permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'community_members' ? false : true,
			);
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.queryByTestId('button-Members (50)')).not.toBeInTheDocument();
		});

		it('calls setActiveTab when a tab is clicked', () => {
			const mockSetActiveTab = vi.fn();
			render(<CommunityInfo {...defaultProps} setActiveTab={mockSetActiveTab} />);
			fireEvent.click(screen.getByTestId('button-General'));
			expect(mockSetActiveTab).toHaveBeenCalledWith('General');
		});
	});

	// ─── Share button ─────────────────────────────────────────────────────────
	describe('Share button', () => {
		it('copies share URL to clipboard when Share is clicked', () => {
			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Share'));
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://share.example.com/test');
		});

		it('shows notification after copying link', () => {
			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Share'));
			expect(showNotification).toHaveBeenCalledWith('Link copied!', '');
		});
	});

	// ─── Delete modal ─────────────────────────────────────────────────────────
	describe('Delete modal', () => {
		it('does not show delete modal initially', () => {
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});

		it('opens delete modal when Delete Community is clicked', () => {
			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Community'));
			expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
		});

		it('Delete Community button is disabled without delete permission', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) =>
				resource === 'communities' && action === 'delete' ? false : true,
			);
			render(<CommunityInfo {...defaultProps} />);
			expect(screen.getByTestId('button-Delete Community')).toBeDisabled();
		});

		it('calls deleteCommunityAPI when delete is confirmed', async () => {
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			expect(mockDeleteCommunityAPI).toHaveBeenCalledWith('com-1');
		});

		it('calls deleteCommunity store action after successful deletion', async () => {
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			await waitFor(() => {
				expect(mockDeleteCommunity).toHaveBeenCalledWith('com-1');
			});
		});

		it('navigates to communities after successful deletion', async () => {
			mockDeleteCommunityAPI.mockResolvedValue({ code: 200 });

			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});

			await waitFor(() => {
				expect(mockReplace).toHaveBeenCalledWith('manage/communities');
			});
		});

		it('closes delete modal when Close is clicked', async () => {
			render(<CommunityInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Delete Community'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-close'));
			});

			expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument();
		});
	});
});
