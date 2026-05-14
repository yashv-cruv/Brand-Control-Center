import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

// ─── Test data ────────────────────────────────────────────────────────────────
import { getPlacementListAPI } from '@lib/api/placement';
import { getEmbedListAPI } from '@lib/api/embed';
import AdPlacementFilter, { IPlacementItem, IEmbedItem } from '../AdPlacementFilter';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
		<button onClick={onClick}>{children}</button>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
}));

vi.mock('@components/bootstrap/Badge', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => (
		<span data-testid='badge'>{children}</span>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: () => <span data-testid='icon' />,
}));

vi.mock('@common/partial/Manage/Checkbox', () => ({
	__esModule: true,
	default: ({
		checked,
		onChange,
		id,
	}: {
		checked?: boolean;
		onChange?: () => void;
		id?: string;
	}) => <input id={id} type='checkbox' checked={checked} onChange={onChange ?? (() => {})} />,
}));

vi.mock('../AdPlacementConflictModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onConfirm,
		onClose,
	}: {
		isOpen: boolean;
		onConfirm: () => void;
		onClose: () => void;
	}) =>
		isOpen ? (
			<div data-testid='conflict-modal'>
				<button data-testid='confirm-conflict' onClick={onConfirm}>
					Confirm
				</button>
				<button data-testid='cancel-conflict' onClick={onClose}>
					Cancel
				</button>
			</div>
		) : null,
}));

vi.mock('@lib/api/placement', () => ({
	__esModule: true,
	getPlacementListAPI: vi.fn(),
}));

vi.mock('@lib/api/embed', () => ({
	__esModule: true,
	getEmbedListAPI: vi.fn(),
}));

vi.mock('@common/partial/Embed/functions', () => ({
	__esModule: true,
	embedTypes: [{ value: 'inline', label: 'Inline' }],
	embedStyles: [{ value: 'card', label: 'Card' }],
}));

vi.mock('@common/partial/Grow/Placement/functions', () => ({
	__esModule: true,
	placementType: [{ value: 'feed', label: 'Feed' }],
}));

const mockGetPlacementListAPI = getPlacementListAPI as ReturnType<typeof vi.fn>;
const mockGetEmbedListAPI = getEmbedListAPI as ReturnType<typeof vi.fn>;

const MOCK_PLACEMENTS: IPlacementItem[] = [
	{ _id: 'p1', name: 'Homepage Feed', feed_type: 'brand', type: 'feed', is_used: false },
	{ _id: 'p2', name: 'Community Feed', feed_type: 'community', type: 'feed', is_used: false },
	{ _id: 'p3', name: 'Used Placement', feed_type: 'brand', type: 'feed', is_used: true },
];

const MOCK_EMBEDS: IEmbedItem[] = [
	{ _id: 'e1', name: 'Sidebar Embed', type: 'inline', style: 'card', is_used: false },
	{ _id: 'e2', name: 'Header Embed', type: 'inline', style: 'card', is_used: true },
];

const DEFAULT_PROPS = {
	selectedPlacements: null as IPlacementItem[] | null,
	selectedEmbeds: null as IEmbedItem[] | null,
	presetId: 'preset-123',
	type: 'preset' as const,
	onApply: vi.fn(),
	onClose: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AdPlacementFilter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetPlacementListAPI.mockResolvedValue({ data: { placements: MOCK_PLACEMENTS } });
		mockGetEmbedListAPI.mockResolvedValue({ data: { embeds: MOCK_EMBEDS } });
	});

	describe('Loading state', () => {
		it('shows spinner while data is loading', () => {
			mockGetPlacementListAPI.mockReturnValue(new Promise(() => {}));
			mockGetEmbedListAPI.mockReturnValue(new Promise(() => {}));

			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	describe('Placements tab (default)', () => {
		it('renders placement items after loading', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				expect(screen.getByText('Homepage Feed')).toBeInTheDocument();
				// "Community Feed" appears as both name and badge label — use getAllByText
				expect(screen.getAllByText('Community Feed').length).toBeGreaterThan(0);
			});
		});

		it('renders "All Placements" select-all row', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				expect(screen.getByText('All Placements')).toBeInTheDocument();
			});
		});

		it('shows count of placements in tab label', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				// The tab shows "Placements (3)" — count is in a child span, match with regex
				expect(screen.getByText(/\(3\)/)).toBeInTheDocument();
			});
		});

		it('renders badges for placement feed_type and type', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				const badges = screen.getAllByTestId('badge');
				expect(badges.length).toBeGreaterThan(0);
			});
		});
	});

	describe('Tab switching', () => {
		it('switches to Embeds tab and shows embed items', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('All Placements'));

			fireEvent.click(screen.getByText('Embeds'));

			await waitFor(() => {
				expect(screen.getByText('Sidebar Embed')).toBeInTheDocument();
				expect(screen.getByText('Header Embed')).toBeInTheDocument();
			});
		});

		it('shows "All Embeds" select-all row in Embeds tab', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('All Placements'));

			fireEvent.click(screen.getByText('Embeds'));

			await waitFor(() => {
				expect(screen.getByText('All Embeds')).toBeInTheDocument();
			});
		});
	});

	describe('Search', () => {
		it('filters placements by search query', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('Homepage Feed'));

			const searchInput = screen.getByPlaceholderText('Search placements');
			fireEvent.change(searchInput, { target: { value: 'Community' } });

			// p2 name "Community Feed" appears (as text + possibly badge), but "Homepage Feed" should be gone
			expect(screen.getAllByText('Community Feed').length).toBeGreaterThan(0);
			expect(screen.queryByText('Homepage Feed')).not.toBeInTheDocument();
		});

		it('shows no-results message when search has no match', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('Homepage Feed'));

			const searchInput = screen.getByPlaceholderText('Search placements');
			fireEvent.change(searchInput, { target: { value: 'nonexistent-xyz' } });

			expect(
				screen.getByText(/No placements found for "nonexistent-xyz"/i),
			).toBeInTheDocument();
		});
	});

	describe('Apply / Cancel', () => {
		it('calls onApply and onClose when Apply is clicked with no conflicts', async () => {
			// Use empty arrays so no is_used items are included → no conflict modal
			const onApply = vi.fn();
			const onClose = vi.fn();
			render(
				<AdPlacementFilter
					{...DEFAULT_PROPS}
					selectedPlacements={[]}
					selectedEmbeds={[]}
					onApply={onApply}
					onClose={onClose}
				/>,
			);

			await waitFor(() => screen.getByText('Apply'));

			fireEvent.click(screen.getByText('Apply'));

			expect(onApply).toHaveBeenCalledWith([], [], false);
			expect(onClose).toHaveBeenCalled();
		});

		it('calls onClose when Cancel is clicked', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('Cancel'));

			fireEvent.click(screen.getByText('Cancel'));

			expect(DEFAULT_PROPS.onClose).toHaveBeenCalled();
		});
	});

	describe('Conflict detection', () => {
		it('shows conflict modal when applying items with is_used=true', async () => {
			// Start with null (all) which includes p3 (is_used=true)
			render(<AdPlacementFilter {...DEFAULT_PROPS} selectedPlacements={null} />);

			await waitFor(() => screen.getByText('Apply'));

			fireEvent.click(screen.getByText('Apply'));

			await waitFor(() => {
				expect(screen.getByTestId('conflict-modal')).toBeInTheDocument();
			});
		});

		it('proceeds with apply after confirming conflict', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} selectedPlacements={null} />);

			await waitFor(() => screen.getByText('Apply'));

			fireEvent.click(screen.getByText('Apply'));

			await waitFor(() => screen.getByTestId('confirm-conflict'));

			fireEvent.click(screen.getByTestId('confirm-conflict'));

			// onApply/onClose are deferred via setTimeout(0) to avoid a framer-motion
			// AnimatePresence race when the conflict modal unmounts in production.
			await waitFor(() => {
				expect(DEFAULT_PROPS.onApply).toHaveBeenCalled();
				expect(DEFAULT_PROPS.onClose).toHaveBeenCalled();
			});
		});

		it('dismisses conflict modal on cancel without calling onApply', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} selectedPlacements={null} />);

			await waitFor(() => screen.getByText('Apply'));

			fireEvent.click(screen.getByText('Apply'));

			await waitFor(() => screen.getByTestId('cancel-conflict'));

			fireEvent.click(screen.getByTestId('cancel-conflict'));

			// Flush any pending setTimeout(0) before asserting onApply was not called.
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(DEFAULT_PROPS.onApply).not.toHaveBeenCalled();
		});
	});

	describe('Empty states', () => {
		it('shows "No placements available" when placements list is empty', async () => {
			mockGetPlacementListAPI.mockResolvedValue({ data: { placements: [] } });

			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => {
				expect(screen.getByText('No placements available')).toBeInTheDocument();
			});
		});

		it('shows "No embeds available" when embeds list is empty', async () => {
			mockGetEmbedListAPI.mockResolvedValue({ data: { embeds: [] } });

			render(<AdPlacementFilter {...DEFAULT_PROPS} />);

			await waitFor(() => screen.getByText('All Placements'));

			fireEvent.click(screen.getByText('Embeds'));

			await waitFor(() => {
				expect(screen.getByText('No embeds available')).toBeInTheDocument();
			});
		});
	});

	describe('Select-all toggle', () => {
		it('toggles all placements off when "All Placements" is clicked while all are selected', async () => {
			render(<AdPlacementFilter {...DEFAULT_PROPS} selectedPlacements={null} />);

			await waitFor(() => screen.getByText('All Placements'));

			// Click select-all to deselect all
			fireEvent.click(screen.getByText('All Placements').closest('[role="button"]')!);

			// Now the count should show 0 selected
			await waitFor(() => {
				expect(screen.getByText(/0 of 3/)).toBeInTheDocument();
			});
		});
	});
});
