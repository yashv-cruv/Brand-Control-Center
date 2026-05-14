import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupSubscribersTable from '../GroupSubscribersTable';

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/validation/validateAvatar', () => ({
	__esModule: true,
	validateAvatar: vi.fn((_isAvatar: boolean, url: string) => url),
}));

vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: vi.fn((_type: string, nickname: string) => `https://example.com/${nickname}`),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Sortable data hook mock ──────────────────────────────────────────────────
vi.mock('@hooks/useSortableData', () => ({
	__esModule: true,
	default: vi.fn((items: any[]) => ({
		sortedItems: items,
		sortConfig: null,
		requestSort: vi.fn(),
	})),
}));

// ─── Clipboard mock ───────────────────────────────────────────────────────────
const mockClipboardCopy = vi.fn();

vi.mock('use-clipboard-copy', () => ({
	__esModule: true,
	useClipboard: () => ({ copy: mockClipboardCopy }),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
		href,
		tag,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		icon?: string;
		href?: string;
		tag?: string;
		color?: string;
		isLight?: boolean;
		rounded?: number;
		target?: string;
		rel?: string;
	}) => (
		<button data-testid={`button-${icon ?? 'default'}`} onClick={onClick}>
			{children}
		</button>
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
	DropdownItem: ({ children }: { children?: React.ReactNode; isDivider?: boolean }) => (
		<div>{children}</div>
	),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

vi.mock('@common/partial/TableCellWithAvatar', () => ({
	__esModule: true,
	default: ({
		title,
		titlePrefix,
		subTitle,
	}: {
		title?: string;
		titlePrefix?: string;
		subTitle?: string;
		avatarImage?: any;
		redirectTo?: string;
		toolTipText?: string;
		hasTextTruncate?: boolean;
	}) => (
		<div data-testid='table-cell-avatar'>
			{title && (
				<span data-testid='cell-title'>
					{titlePrefix}
					{title}
				</span>
			)}
			{subTitle && <span data-testid='cell-subtitle'>{subTitle}</span>}
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeSubscriber = (overrides: Partial<any> = {}): any => ({
	member_id: 'sub-1',
	name: 'Test Subscriber',
	nickname: 'testsubscriber',
	is_active_user: true,
	is_avatar: false,
	profile_image: 'http://example.com/avatar.jpg',
	share_url: 'https://example.com/testsubscriber',
	is_brand_system_user: false,
	bio: '',
	...overrides,
});

const mockPaginationConfig: any = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupSubscribersTable', () => {
	const mockSetPaginationConfig = vi.fn();

	const defaultProps = {
		data: [] as any[],
		paginationConfig: mockPaginationConfig,
		setPaginationConfig: mockSetPaginationConfig,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Table columns ────────────────────────────────────────────────────────
	describe('Table columns', () => {
		it('renders Name column header', () => {
			render(<GroupSubscribersTable {...defaultProps} />);
			expect(screen.getByText('Name')).toBeInTheDocument();
		});

		it('renders sort icon on Name column', () => {
			render(<GroupSubscribersTable {...defaultProps} />);
			expect(screen.getByTestId('custom-sort')).toBeInTheDocument();
		});
	});

	// ─── Subscriber rows ──────────────────────────────────────────────────────
	describe('Subscriber rows', () => {
		it('renders a row for each subscriber', () => {
			const data = [
				makeSubscriber({ member_id: 'sub-1', nickname: 'alice' }),
				makeSubscriber({ member_id: 'sub-2', nickname: 'bob' }),
			];
			render(<GroupSubscribersTable {...defaultProps} data={data} />);
			expect(screen.getByText('@alice')).toBeInTheDocument();
			expect(screen.getByText('@bob')).toBeInTheDocument();
		});

		it('renders empty table when no subscribers', () => {
			render(<GroupSubscribersTable {...defaultProps} data={[]} />);
			const rows = screen.queryAllByRole('row');
			expect(rows).toHaveLength(1);
		});

		it('renders subscriber real name as subtitle', () => {
			render(<GroupSubscribersTable {...defaultProps} data={[makeSubscriber()]} />);
			expect(screen.getByText('Test Subscriber')).toBeInTheDocument();
		});
	});

	// ─── Share subscriber ─────────────────────────────────────────────────────
	describe('Share subscriber profile', () => {
		it('copies subscriber share URL to clipboard when Share is clicked', async () => {
			render(<GroupSubscribersTable {...defaultProps} data={[makeSubscriber()]} />);
			await act(async () => {
				fireEvent.click(screen.getByText('Share'));
			});
			expect(mockClipboardCopy).toHaveBeenCalledWith('https://example.com/testsubscriber');
		});
	});

	// ─── View Profile ─────────────────────────────────────────────────────────
	describe('View Profile', () => {
		it('renders View Profile button for each subscriber', () => {
			render(<GroupSubscribersTable {...defaultProps} data={[makeSubscriber()]} />);
			expect(screen.getByText('View Profile')).toBeInTheDocument();
		});
	});

	// ─── No action buttons ─────────────────────────────────────────────────────
	describe('Read-only behaviour', () => {
		it('does not render a Remove button for subscribers', () => {
			render(<GroupSubscribersTable {...defaultProps} data={[makeSubscriber()]} />);
			expect(screen.queryByText('Remove as Member')).not.toBeInTheDocument();
		});
	});
});
