import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupInfo from '../GroupInfo';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	deleteLoopAPI: vi.fn(),
}));

// ─── Utility / permission mocks ───────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.jpg'),
	onImageError: vi.fn(),
}));

vi.mock('@common/function/privacyConfig', () => ({
	__esModule: true,
	publicCommunityLoopconfig: [
		{
			title: 'Visibility',
			id: 3,
			access_types: [
				{ id: 5, title: 'Everyone', icon: 'Public', description: '' },
				{ id: 6, title: 'Group Members Only', icon: 'Lock', description: '' },
			],
		},
		{
			title: 'Who Can Post',
			id: 5,
			access_types: [
				{ id: 7, title: 'All Members', icon: 'Group', description: '' },
				{ id: 8, title: 'Admins Only', icon: 'AdminPanelSettings', description: '' },
			],
		},
	],
	privateCommunityLoopConfig: [
		{
			title: 'Visibility',
			id: 4,
			access_types: [
				{ id: 5, title: 'Everyone', icon: 'Public', description: '' },
				{ id: 6, title: 'Group Members Only', icon: 'Lock', description: '' },
			],
		},
		{
			title: 'Who Can Post',
			id: 6,
			access_types: [
				{ id: 7, title: 'All Members', icon: 'Group', description: '' },
				{ id: 8, title: 'Admins Only', icon: 'AdminPanelSettings', description: '' },
			],
		},
	],
}));

vi.mock('@common/function/handleQueryParam', () => ({
	__esModule: true,
	updateQueryParams: vi.fn(),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		deleteGroup: {
			title: 'Delete Group',
			message: 'Are you sure you want to delete this group?',
			confirmLabel: 'Delete',
		},
	},
}));

vi.mock('@common/partial/GenericsComponents', () => ({
	__esModule: true,
	CommonGroupDeleteMessageComponent: ({ message }: { message: string }) => <span>{message}</span>,
}));

vi.mock('@common/partial/PermissionsTable/helper', () => ({
	__esModule: true,
	capitalizeFirstLetter: vi.fn((s: string) => s.charAt(0).toUpperCase() + s.slice(1)),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockReplace = vi.fn();

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({ replace: mockReplace, push: vi.fn() }),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				groups: { path: 'manage/groups' },
			},
		},
	},
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockClipboardCopy = vi.fn();

vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
let capturedDeleteProceed: ((id: any) => void) | null = null;
let capturedDeleteClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onProceed,
		onClose,
		items,
		isLoading,
	}: {
		isOpen: boolean;
		config: any;
		items?: any;
		isLoading?: boolean;
		onClose: () => void;
		onProceed: (id: any) => void;
	}) => {
		capturedDeleteProceed = onProceed;
		capturedDeleteClose = onClose;
		return isOpen ? (
			<div data-testid='delete-group-modal'>
				{isLoading && <span data-testid='modal-loading'>loading</span>}
				<button data-testid='delete-confirm' onClick={() => onProceed(items?.id)}>
					Delete
				</button>
				<button data-testid='delete-cancel' onClick={onClose}>
					Cancel
				</button>
			</div>
		) : null;
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		color,
		isLight,
		isOutline,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		isOutline?: boolean;
		className?: string;
		rounded?: number;
	}) => {
		const label =
			typeof children === 'string' && children.trim()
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
	default: ({ children }: any) => <div data-testid='card'>{children}</div>,
	CardLabel: ({ children, title }: any) => (
		<div data-testid='card-label' title={title}>
			{children}
		</div>
	),
	CardSubTitle: ({ children, className, tag }: any) => (
		<div data-testid='card-subtitle' className={className}>
			{children}
		</div>
	),
	CardTitle: ({ children, className }: any) => (
		<div data-testid='card-title' className={className}>
			{children}
		</div>
	),
}));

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
	DropdownItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className }: { icon: string; className?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src, size, onError }: { src: string; size?: number; onError?: any }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { deleteLoopAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';

const mockDeleteLoopAPI = deleteLoopAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeGroupDetails = (overrides: Partial<any> = {}): any => ({
	chat_id: 'group-1',
	is_welcome_loop: false,
	type: 1,
	share_url: 'https://example.com/group-1',
	settings: { discoverable: true },
	slug: 'test-group',
	is_ai_generated: false,
	position: 1,
	group: {
		group_id: 'g-1',
		group_name: 'Test Group',
		group_description: 'Test description',
		color_code: '#000',
		text_color_code: '#fff',
		dp: '',
		dp_s: '',
		dp_m: '',
		dp_l: '',
		no_of_views: 0,
		no_of_videos: 5,
		no_of_members: 3,
		no_of_subscribers: 10,
		no_of_comments: 0,
		no_of_reactions: 0,
		created_at: '2024-01-01T00:00:00Z',
	},
	logged_in_user_status: 1,
	owner: {
		member_id: 'owner-1',
		name: 'Owner Name',
		bio: '',
		username: 'owneruser',
		phone: '',
		is_avatar: false,
		is_brand_system_user: false,
		brand: { brand_user_logo: 0, brand_id: 1, brand_slug: 'brand' },
		profile_image: '',
		profile_image_s: '',
		profile_image_m: '',
		profile_image_l: '',
	},
	actions: [
		{ action_id: 3, access_type_id: 5 },
		{ action_id: 5, access_type_id: 7 },
	],
	community: {
		community_id: 'com-1',
		slug: 'test-community',
		handle: 'test-community',
		name: 'Test Community',
		description: 'A test community',
		color_code: '#000',
		text_color_code: '#fff',
		dp: '',
		dp_s: '',
		dp_m: '',
		dp_l: '',
		share_url: 'https://example.com/community',
		type: 1,
		pinned_groups_count: 0,
	},
	...overrides,
});

const makeStats = (overrides: Partial<any> = {}): any => ({
	posts: 5,
	members: 3,
	subscribers: 10,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupInfo', () => {
	const mockSetActiveTab = vi.fn();

	const defaultProps = {
		groupDetails: makeGroupDetails(),
		stats: makeStats(),
		activeTab: 'Details',
		setActiveTab: mockSetActiveTab,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		capturedDeleteProceed = null;
		capturedDeleteClose = null;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders group name', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getAllByText('Test Group').length).toBeGreaterThan(0);
		});

		it('renders group description', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('Test description')).toBeInTheDocument();
		});

		it('renders owner username', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('@owneruser')).toBeInTheDocument();
		});

		it('renders community name', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('Test Community')).toBeInTheDocument();
		});

		it('renders Created By label', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('Created By')).toBeInTheDocument();
		});

		it('renders Posted in label', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('Posted in')).toBeInTheDocument();
		});
	});

	// ─── Tab navigation ───────────────────────────────────────────────────────
	describe('Tab navigation', () => {
		it('renders Details tab button', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText('Details')).toBeInTheDocument();
		});

		it('renders Posts tab button with count', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText(/Posts \(5\)/)).toBeInTheDocument();
		});

		it('renders Members tab button with count', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText(/Members \(3\)/)).toBeInTheDocument();
		});

		it('renders Subscribers tab button with count', () => {
			render(<GroupInfo {...defaultProps} />);
			expect(screen.getByText(/Subscribers \(10\)/)).toBeInTheDocument();
		});

		it('calls setActiveTab with "Posts" when Posts tab is clicked', () => {
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText(/Posts \(5\)/));
			expect(mockSetActiveTab).toHaveBeenCalledWith('Posts');
		});

		it('calls setActiveTab with "Members" when Members tab is clicked', () => {
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText(/Members \(3\)/));
			expect(mockSetActiveTab).toHaveBeenCalledWith('Members');
		});

		it('does not render Posts tab when hasPermission("posts", "view") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'posts' && action === 'view') return false;
				return true;
			});
			render(<GroupInfo {...defaultProps} />);
			expect(screen.queryByText(/Posts \(/)).not.toBeInTheDocument();
		});
	});

	// ─── Share group ──────────────────────────────────────────────────────────
	describe('Share group', () => {
		it('copies share URL to clipboard when Share button is clicked', () => {
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByTestId('button-Share'));
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/group-1');
		});
	});

	// ─── Delete group ─────────────────────────────────────────────────────────
	describe('Delete group', () => {
		it('opens delete modal when Delete Group is clicked', () => {
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText('Delete Group'));
			expect(screen.getByTestId('delete-group-modal')).toBeInTheDocument();
		});

		it('calls deleteLoopAPI when delete is confirmed', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText('Delete Group'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});
			expect(mockDeleteLoopAPI).toHaveBeenCalled();
		});

		it('navigates to groups list after successful deletion', async () => {
			mockDeleteLoopAPI.mockResolvedValue({ code: 200 });
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText('Delete Group'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('delete-confirm'));
			});
			await waitFor(() => {
				expect(mockReplace).toHaveBeenCalledWith('manage/groups');
			});
		});

		it('closes delete modal when cancel is clicked', () => {
			render(<GroupInfo {...defaultProps} />);
			fireEvent.click(screen.getByText('Delete Group'));
			expect(screen.getByTestId('delete-group-modal')).toBeInTheDocument();
			fireEvent.click(screen.getByTestId('delete-cancel'));
			expect(screen.queryByTestId('delete-group-modal')).not.toBeInTheDocument();
		});

		it('delete button is disabled when hasPermission("groups", "delete") returns false', () => {
			mockHasPermission.mockImplementation((resource: string, action: string) => {
				if (resource === 'groups' && action === 'delete') return false;
				return true;
			});
			render(<GroupInfo {...defaultProps} />);
			const deleteButton = screen.getByText('Delete Group').closest('button');
			expect(deleteButton).toBeDisabled();
		});
	});

	// ─── Stats ────────────────────────────────────────────────────────────────
	describe('Stats display', () => {
		it('renders posts count', () => {
			render(<GroupInfo {...defaultProps} stats={makeStats({ posts: 15 })} />);
			expect(screen.getByText('15')).toBeInTheDocument();
		});

		it('renders members count', () => {
			render(<GroupInfo {...defaultProps} stats={makeStats({ members: 7 })} />);
			expect(screen.getByText('7')).toBeInTheDocument();
		});
	});
});
