import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GeneralModeratorsCard from '../GeneralModeratorsCard';

// ─── JSS mock ─────────────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({ cardContainer: 'card-container' }),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: (type: string) => `default-${type}.png`,
	onImageError: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({
		src,
		onError,
	}: {
		src: string;
		size?: number;
		color?: string;
		onError?: (e: any) => void;
	}) => <img data-testid='avatar' src={src} onError={onError} alt='avatar' />,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
		isLink?: boolean;
	}) => (
		<button data-testid={`button-${color ?? 'default'}`} disabled={isDisable} onClick={onClick}>
			{children}
		</button>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { hasPermission } from '@common/function/permissionUtils';

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeItem = (overrides: Partial<any> = {}) => ({
	id: 'user-123',
	profileImage: 'http://example.com/avatar.jpg',
	nickname: 'johndoe',
	name: 'John Doe',
	bio: 'Community moderator',
	isOwner: false,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GeneralModeratorsCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders nickname with @ prefix', () => {
			render(<GeneralModeratorsCard item={makeItem()} />);
			expect(screen.getByText('@johndoe')).toBeInTheDocument();
		});

		it('renders name', () => {
			render(<GeneralModeratorsCard item={makeItem()} />);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('renders bio', () => {
			render(<GeneralModeratorsCard item={makeItem()} />);
			expect(screen.getByText('Community moderator')).toBeInTheDocument();
		});

		it('renders avatar with profile image', () => {
			render(<GeneralModeratorsCard item={makeItem()} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'http://example.com/avatar.jpg');
		});
	});

	// ─── Owner badge ──────────────────────────────────────────────────────────
	describe('Owner badge', () => {
		it('shows "Owner" badge when isOwner is true', () => {
			render(<GeneralModeratorsCard item={makeItem({ isOwner: true })} />);
			expect(screen.getByText('Owner')).toBeInTheDocument();
		});

		it('does not show "Owner" badge when isOwner is false', () => {
			render(<GeneralModeratorsCard item={makeItem({ isOwner: false })} />);
			expect(screen.queryByText('Owner')).not.toBeInTheDocument();
		});
	});

	// ─── Remove button ────────────────────────────────────────────────────────
	describe('Remove button', () => {
		it('shows Remove button when isRemovable=true and onRemove is provided', () => {
			render(
				<GeneralModeratorsCard item={makeItem()} isRemovable={true} onRemove={vi.fn()} />,
			);
			expect(screen.getByText('Remove as Admin')).toBeInTheDocument();
		});

		it('does not show Remove button when isRemovable=false', () => {
			render(
				<GeneralModeratorsCard item={makeItem()} isRemovable={false} onRemove={vi.fn()} />,
			);
			expect(screen.queryByText('Remove as Admin')).not.toBeInTheDocument();
		});

		it('does not show Remove button when onRemove is not provided', () => {
			render(<GeneralModeratorsCard item={makeItem()} isRemovable={true} />);
			expect(screen.queryByText('Remove as Admin')).not.toBeInTheDocument();
		});

		it('calls onRemove with item.id when Remove is clicked', () => {
			const mockOnRemove = vi.fn();
			render(
				<GeneralModeratorsCard
					item={makeItem()}
					isRemovable={true}
					onRemove={mockOnRemove}
				/>,
			);
			fireEvent.click(screen.getByText('Remove as Admin'));
			expect(mockOnRemove).toHaveBeenCalledWith('user-123');
		});

		it('Remove button is disabled without community_members delete permission', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<GeneralModeratorsCard item={makeItem()} isRemovable={true} onRemove={vi.fn()} />,
			);
			expect(screen.getByTestId('button-danger')).toBeDisabled();
		});

		it('Remove button is enabled with community_members delete permission', () => {
			mockHasPermission.mockReturnValue(true);
			render(
				<GeneralModeratorsCard item={makeItem()} isRemovable={true} onRemove={vi.fn()} />,
			);
			expect(screen.getByTestId('button-danger')).not.toBeDisabled();
		});
	});

	// ─── Analytics tracking ───────────────────────────────────────────────────
	describe('Analytics tracking', () => {
		it('tracks ModeratorRemoved when Remove is clicked', () => {
			render(
				<GeneralModeratorsCard item={makeItem()} isRemovable={true} onRemove={vi.fn()} />,
			);
			fireEvent.click(screen.getByText('Remove as Admin'));
			expect(mockTrack).toHaveBeenCalledWith('ModeratorRemoved', {
				moderator_name: 'John Doe',
			});
		});
	});
});
