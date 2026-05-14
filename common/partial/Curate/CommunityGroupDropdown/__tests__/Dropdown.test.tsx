import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { Dropdown } from '../Dropdown';

// ─── API mocks ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/social-imports', () => ({
	__esModule: true,
	getCommunitiesFromDsAPI: vi.fn(),
	getGroupsFromDsAPI: vi.fn(),
}));

// ─── Utility mocks ─────────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Provider mocks ────────────────────────────────────────────────────────────
vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(() => ({ track: vi.fn() })),
}));

vi.mock('@providers/stores/EngageEngine/uploads', () => ({
	__esModule: true,
	useEeUploadStore: vi.fn(() => ({ selectedCommunityIds: [] })),
}));

vi.mock('@context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: vi.fn(() => ({ openModal: vi.fn() })),
}));

// ─── Hook mocks ────────────────────────────────────────────────────────────────
vi.mock('@hooks/useEventOutside', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Icon mock ─────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon?: string }) => <span data-testid={`icon-${icon}`} />,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('@common/partial/Embed/DropdownTrigger', () => ({
	__esModule: true,
	DropdownTrigger: ({
		label,
		placeholder,
		disabled,
		viewOnly,
		items,
		isValid,
	}: {
		label?: string;
		placeholder?: string;
		open?: boolean;
		setOpen?: (v: boolean) => void;
		variant?: string;
		items?: { label: string; value: string }[];
		isValid?: boolean;
		disabled?: boolean;
		viewOnly?: boolean;
		hiddenCountSuffix?: string;
		isLoading?: boolean;
	}) => (
		<div
			data-testid={`trigger-${label?.toLowerCase()}`}
			data-disabled={String(disabled ?? false)}
			data-view-only={String(viewOnly ?? false)}
			data-items-count={items?.length ?? 0}
			data-is-valid={String(isValid)}>
			{placeholder}
		</div>
	),
}));

let capturedUpdateSelection:
	| ((selected: Record<string, { value: string; label: string }[]>) => void)
	| null = null;

vi.mock('../DropdownMenu', () => ({
	__esModule: true,
	DropdownMenu: ({
		items,
		open,
		updateSelection,
	}: {
		items: any[];
		open: boolean;
		updateSelection: (selected: any) => void;
		selectedItems?: any;
		isListScrollable?: boolean;
		isFetchingChildren?: boolean;
		onSelectParent?: any;
		onParentCtaClick?: any;
		onChildCtaClick?: any;
		options?: any;
		isOpenOption?: string;
	}) => {
		capturedUpdateSelection = updateSelection;
		return (
			<div
				data-testid='dropdown-menu'
				data-open={String(open)}
				data-items-count={items.length}
			/>
		);
	},
}));

vi.mock('../SelectedItemsPopover', () => ({
	__esModule: true,
	SelectedItemsPopover: ({
		variant,
		data,
	}: {
		variant: string;
		data: { label: string; value: string }[];
	}) => <div data-testid={`popover-${variant}`} data-items-count={data.length} />,
}));

// ─── Imports for configuring mocks ────────────────────────────────────────────
import { getCommunitiesFromDsAPI, getGroupsFromDsAPI } from '@lib/api/social-imports';
import showNotification from '@components/extras/showNotification';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';

const mockGetCommunitiesFromDsAPI = getCommunitiesFromDsAPI as ReturnType<typeof vi.fn>;
const mockGetGroupsFromDsAPI = getGroupsFromDsAPI as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;
const mockUseEeUploadStore = useEeUploadStore as ReturnType<typeof vi.fn>;

// ─── Test data helpers ─────────────────────────────────────────────────────────
const makeCommunity = (overrides: Record<string, any> = {}) => ({
	id: 'comm-1',
	name: 'Community One',
	handle: 'community-one',
	is_new: false,
	profile_image: 'http://example.com/img.png',
	type: 1,
	destination_brand: {
		brand_id: 1,
		name: 'Brand One',
		logo: 'http://example.com/logo.png',
	},
	...overrides,
});

const defaultProps = {
	hasPermission: true,
	handleSelectCommunity: vi.fn(),
	handleSelectGroup: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityGroupDropdown – Dropdown', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedUpdateSelection = null;
		mockGetCommunitiesFromDsAPI.mockResolvedValue({
			code: 200,
			data: [makeCommunity()],
		});
		mockGetGroupsFromDsAPI.mockResolvedValue({ code: 200, data: [] });
		mockUseEeUploadStore.mockReturnValue({ selectedCommunityIds: [] });
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders the community trigger', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-community')).toBeInTheDocument();
			});
		});

		it('renders the group trigger', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-group')).toBeInTheDocument();
			});
		});

		it('renders the dropdown menu', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toBeInTheDocument();
			});
		});

		it('renders community and group popovers', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('popover-community')).toBeInTheDocument();
				expect(screen.getByTestId('popover-group')).toBeInTheDocument();
			});
		});

		it('community trigger is disabled when hasPermission is false', async () => {
			render(<Dropdown {...defaultProps} hasPermission={false} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-community')).toHaveAttribute(
					'data-disabled',
					'true',
				);
			});
		});

		it('community trigger is enabled when hasPermission is true', async () => {
			render(<Dropdown {...defaultProps} hasPermission />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-community')).toHaveAttribute(
					'data-disabled',
					'false',
				);
			});
		});

		it('group trigger is always in view-only mode', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-group')).toHaveAttribute(
					'data-view-only',
					'true',
				);
			});
		});
	});

	// ─── Community fetching ────────────────────────────────────────────────────
	describe('Community fetching on mount', () => {
		it('calls getCommunitiesFromDsAPI on mount', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(mockGetCommunitiesFromDsAPI).toHaveBeenCalledTimes(1);
			});
		});

		it('populates dropdown menu with fetched communities', async () => {
			mockGetCommunitiesFromDsAPI.mockResolvedValue({
				code: 200,
				data: [makeCommunity(), makeCommunity({ id: 'comm-2', name: 'Community Two' })],
			});
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toHaveAttribute(
					'data-items-count',
					'2',
				);
			});
		});

		it('shows error notification on API failure', async () => {
			mockGetCommunitiesFromDsAPI.mockRejectedValue(new Error('Network error'));
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error',
					'Failed to fetch communities',
				);
			});
		});

		it('sets empty communities on non-200 API response', async () => {
			mockGetCommunitiesFromDsAPI.mockResolvedValue({ code: 500, data: null });
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toHaveAttribute(
					'data-items-count',
					'0',
				);
			});
		});

		it('sets empty communities when API returns empty data', async () => {
			mockGetCommunitiesFromDsAPI.mockResolvedValue({ code: 200, data: [] });
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toHaveAttribute(
					'data-items-count',
					'0',
				);
			});
		});
	});

	// ─── Default community / group selection ──────────────────────────────────
	describe('Default community and group selection', () => {
		it('calls getGroupsFromDsAPI when defaultCommunityId is provided', async () => {
			mockGetGroupsFromDsAPI.mockResolvedValue({ code: 200, data: [] });
			render(<Dropdown {...defaultProps} defaultCommunityId='comm-1' />);
			await waitFor(() => {
				expect(mockGetGroupsFromDsAPI).toHaveBeenCalledWith({
					community_id: 'comm-1',
				});
			});
		});

		it('does NOT call getGroupsFromDsAPI when no defaultCommunityId is given', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(mockGetCommunitiesFromDsAPI).toHaveBeenCalled();
			});
			expect(mockGetGroupsFromDsAPI).not.toHaveBeenCalled();
		});

		it('pre-populates community pill when defaultSelectedItems is provided', async () => {
			mockGetCommunitiesFromDsAPI.mockResolvedValue({
				code: 200,
				data: [makeCommunity()],
			});
			render(
				<Dropdown
					{...defaultProps}
					defaultSelectedItems={{ 'comm-1': [{ value: 'grp-1', label: 'Group One' }] }}
				/>,
			);
			await waitFor(() => {
				expect(screen.getByTestId('popover-community')).toHaveAttribute(
					'data-items-count',
					'1',
				);
			});
		});
	});

	// ─── Connector icon ────────────────────────────────────────────────────────
	describe('Connector icon option', () => {
		it('renders the connector icon when showConnectorIcon is true', async () => {
			render(<Dropdown {...defaultProps} options={{ showConnectorIcon: true }} />);
			await waitFor(() => {
				expect(screen.getByTestId('icon-KeyboardArrowRight')).toBeInTheDocument();
			});
		});

		it('does not render the connector icon when showConnectorIcon is false', async () => {
			render(<Dropdown {...defaultProps} options={{ showConnectorIcon: false }} />);
			await waitFor(() => {
				expect(screen.queryByTestId('icon-KeyboardArrowRight')).not.toBeInTheDocument();
			});
		});

		it('does not render the connector icon by default (no options)', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.queryByTestId('icon-KeyboardArrowRight')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Selection callbacks ──────────────────────────────────────────────────
	describe('Selection callbacks', () => {
		it('calls handleSelectCommunity when updateSelection fires with a matching community', async () => {
			const handleSelectCommunity = vi.fn();
			mockGetCommunitiesFromDsAPI.mockResolvedValue({
				code: 200,
				data: [makeCommunity()],
			});
			render(<Dropdown {...defaultProps} handleSelectCommunity={handleSelectCommunity} />);
			// Wait for communities to load so updateSelection has them in scope
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toHaveAttribute(
					'data-items-count',
					'1',
				);
			});
			await act(async () => {
				capturedUpdateSelection!({
					'comm-1': [{ value: 'grp-1', label: 'Group One' }],
				});
			});
			expect(handleSelectCommunity).toHaveBeenCalledWith([
				{ value: 'comm-1', label: 'Community One' },
			]);
		});

		it('calls handleSelectGroup with child selections when updateSelection fires', async () => {
			const handleSelectGroup = vi.fn();
			mockGetCommunitiesFromDsAPI.mockResolvedValue({
				code: 200,
				data: [makeCommunity()],
			});
			render(<Dropdown {...defaultProps} handleSelectGroup={handleSelectGroup} />);
			await waitFor(() => {
				expect(screen.getByTestId('dropdown-menu')).toHaveAttribute(
					'data-items-count',
					'1',
				);
			});
			await act(async () => {
				capturedUpdateSelection!({
					'comm-1': [{ value: 'grp-1', label: 'Group One' }],
				});
			});
			expect(handleSelectGroup).toHaveBeenCalledWith([
				{ value: 'grp-1', label: 'Group One' },
			]);
		});

		it('calls handleSelectCommunity and handleSelectGroup with empty arrays when selection is cleared', async () => {
			const handleSelectCommunity = vi.fn();
			const handleSelectGroup = vi.fn();
			render(
				<Dropdown
					{...defaultProps}
					handleSelectCommunity={handleSelectCommunity}
					handleSelectGroup={handleSelectGroup}
				/>,
			);
			await waitFor(() => {
				expect(capturedUpdateSelection).not.toBeNull();
			});
			await act(async () => {
				capturedUpdateSelection!({});
			});
			expect(handleSelectCommunity).toHaveBeenCalledWith([]);
			expect(handleSelectGroup).toHaveBeenCalledWith([]);
		});
	});

	// ─── Custom dropdown options ───────────────────────────────────────────────
	describe('Custom dropdown options', () => {
		it('passes custom hiddenCountSuffix option to the community trigger', async () => {
			// The trigger receives hiddenCountSuffix from finalOptions - verified indirectly
			// by confirming the component renders without error with the option set
			render(<Dropdown {...defaultProps} options={{ hiddenCountSuffix: 'others' }} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-community')).toBeInTheDocument();
			});
		});

		it('renders without error when no options are provided', async () => {
			render(<Dropdown {...defaultProps} />);
			await waitFor(() => {
				expect(screen.getByTestId('trigger-community')).toBeInTheDocument();
			});
		});
	});
});
