import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import ReorderCard from '../ReorderCard';

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@assets/images/community-placeholder.png', () => ({
	__esModule: true,
	default: 'community-placeholder.png',
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({
		children,
		className,
	}: {
		children: React.ReactNode;
		className?: string;
		shadow?: string;
		borderSize?: number;
	}) => (
		<div data-testid='card' className={className}>
			{children}
		</div>
	),
	CardLabel: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='card-label'>{children}</div>
	),
	CardTitle: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='card-title'>{children}</div>
	),
	CardSubTitle: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='card-subtitle' className={className}>
			{children}
		</div>
	),
}));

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
	}) => <img data-testid='avatar' src={src} onError={onError} alt='community avatar' />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, size, className }: { icon: string; size?: string; className?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
		color,
		className,
		isLink,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		icon?: string;
		color?: string;
		className?: string;
		isLink?: boolean;
	}) => (
		<button data-testid={`button-${icon ?? 'default'}`} data-color={color} onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({
		children,
		title,
	}: {
		children: React.ReactNode;
		title: string;
		placement?: string;
		className?: string;
	}) => <div data-tooltip={title}>{children}</div>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockCommunity = {
	community_id: 'com-123',
	name: 'Test Community',
	handle: 'test-community',
	no_of_loops: 5,
	no_of_members: 100,
	no_of_videos: 50,
	dp: 'http://example.com/dp.jpg',
	dp_s: 'http://example.com/dp_s.jpg',
};

const mockDndProps = {
	innerRef: vi.fn(),
	draggableProps: { style: {} },
	dragHandleProps: {},
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ReorderCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders community name', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('Test Community')).toBeInTheDocument();
		});

		it('renders community handle with @ prefix', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('@test-community')).toBeInTheDocument();
		});

		it('renders member count', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('100')).toBeInTheDocument();
		});

		it('renders "Member" label', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('Member')).toBeInTheDocument();
		});

		it('renders groups count', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('5')).toBeInTheDocument();
		});

		it('renders "Groups" label', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('Groups')).toBeInTheDocument();
		});

		it('renders posts count', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('50')).toBeInTheDocument();
		});

		it('renders "Posts" label', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.getByText('Posts')).toBeInTheDocument();
		});

		it('renders community avatar image', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toBeInTheDocument();
			expect(avatar).toHaveAttribute('src', mockCommunity.dp_s);
		});
	});

	// ─── Pin indicator ────────────────────────────────────────────────────────
	describe('Drag indicator visibility', () => {
		it('shows DragIndicator icon when pinned', () => {
			render(
				<ReorderCard community={mockCommunity} isPinned={true} dndProps={mockDndProps} />,
			);
			expect(screen.getByTestId('icon-DragIndicator')).toBeInTheDocument();
		});

		it('does not show DragIndicator icon when not pinned', () => {
			render(
				<ReorderCard community={mockCommunity} isPinned={false} dndProps={mockDndProps} />,
			);
			expect(screen.queryByTestId('icon-DragIndicator')).not.toBeInTheDocument();
		});

		it('does not show DragIndicator icon by default (isPinned not passed)', () => {
			render(<ReorderCard community={mockCommunity} dndProps={mockDndProps} />);
			expect(screen.queryByTestId('icon-DragIndicator')).not.toBeInTheDocument();
		});
	});

	// ─── Pin button icon ──────────────────────────────────────────────────────
	describe('Pin button icon', () => {
		it('shows PushPin1Filled icon when pinned', () => {
			render(
				<ReorderCard community={mockCommunity} isPinned={true} dndProps={mockDndProps} />,
			);
			expect(screen.getByTestId('button-PushPin1Filled')).toBeInTheDocument();
		});

		it('shows PushPin1 icon when not pinned', () => {
			render(
				<ReorderCard community={mockCommunity} isPinned={false} dndProps={mockDndProps} />,
			);
			expect(screen.getByTestId('button-PushPin1')).toBeInTheDocument();
		});
	});

	// ─── Pin actions ──────────────────────────────────────────────────────────
	describe('Pin actions', () => {
		it('calls onPinAdd with community data when pin button clicked and not pinned', () => {
			const mockOnPinAdd = vi.fn();
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={false}
					onPinAdd={mockOnPinAdd}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1'));
			expect(mockOnPinAdd).toHaveBeenCalledWith(mockCommunity);
		});

		it('does not call onPinRemove when pinning', () => {
			const mockOnPinRemove = vi.fn();
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={false}
					onPinRemove={mockOnPinRemove}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1'));
			expect(mockOnPinRemove).not.toHaveBeenCalled();
		});

		it('calls onPinRemove with community data when unpin button clicked and pinned', () => {
			const mockOnPinRemove = vi.fn();
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={true}
					onPinRemove={mockOnPinRemove}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			expect(mockOnPinRemove).toHaveBeenCalledWith(mockCommunity);
		});

		it('does not call onPinAdd when unpinning', () => {
			const mockOnPinAdd = vi.fn();
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={true}
					onPinAdd={mockOnPinAdd}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			expect(mockOnPinAdd).not.toHaveBeenCalled();
		});
	});

	// ─── Analytics tracking ───────────────────────────────────────────────────
	describe('Analytics tracking', () => {
		it('tracks CommunityPinned when pinning', () => {
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={false}
					onPinAdd={vi.fn()}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1'));
			expect(mockTrack).toHaveBeenCalledWith('CommunityPinned', {
				community_id: 'com-123',
				community_name: 'Test Community',
			});
		});

		it('tracks CommunityUnpinned when unpinning', () => {
			render(
				<ReorderCard
					community={mockCommunity}
					isPinned={true}
					onPinRemove={vi.fn()}
					dndProps={mockDndProps}
				/>,
			);
			fireEvent.click(screen.getByTestId('button-PushPin1Filled'));
			expect(mockTrack).toHaveBeenCalledWith('CommunityUnpinned', {
				community_id: 'com-123',
				community_name: 'Test Community',
			});
		});

		it('tracks CommunitiesReordered when isDragging becomes true', async () => {
			const { rerender } = render(
				<ReorderCard
					community={mockCommunity}
					isPinned={true}
					isDragging={false}
					dndProps={mockDndProps}
				/>,
			);

			await act(async () => {
				rerender(
					<ReorderCard
						community={mockCommunity}
						isPinned={true}
						isDragging={true}
						dndProps={mockDndProps}
					/>,
				);
			});

			expect(mockTrack).toHaveBeenCalledWith('CommunitiesReordered', {
				community_id: 'com-123',
				community_name: 'Test Community',
			});
		});

		it('does not track CommunitiesReordered when isDragging remains false', async () => {
			const { rerender } = render(
				<ReorderCard
					community={mockCommunity}
					isPinned={true}
					isDragging={false}
					dndProps={mockDndProps}
				/>,
			);

			await act(async () => {
				rerender(
					<ReorderCard
						community={mockCommunity}
						isPinned={true}
						isDragging={false}
						dndProps={mockDndProps}
					/>,
				);
			});

			expect(mockTrack).not.toHaveBeenCalledWith('CommunitiesReordered', expect.anything());
		});
	});
});
