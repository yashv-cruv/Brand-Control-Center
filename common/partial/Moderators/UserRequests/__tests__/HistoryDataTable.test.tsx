import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── dayjs mock ───────────────────────────────────────────────────────────────
vi.mock('dayjs', () => ({
	default: vi.fn(() => ({
		format: vi.fn(() => 'Jan 01, 2024, 10:00 AM'),
	})),
}));

// ─── validateAvatar mock ──────────────────────────────────────────────────────
vi.mock('@common/function/validation/validateAvatar', () => ({
	validateAvatar: vi.fn(() => 'https://avatar.url/test.jpg'),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	default: ({
		src,
		size,
	}: {
		src: string;
		size?: number;
		className?: string;
		color?: string;
		border?: number;
	}) => <img data-testid='avatar' src={src} alt='avatar' data-size={size} />,
}));

// ─── RenderBadge mock ─────────────────────────────────────────────────────────
vi.mock('../TableCells', () => ({
	RenderBadge: ({ type }: { type: number }) => (
		<span data-testid='render-badge' data-type={type}>
			Badge-{type}
		</span>
	),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import UserRequestsHistoryTable from '../HistoryDataTable';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import dayjs from 'dayjs';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockColumns = [
	{ key: 'date', label: 'Date', style: {}, isSort: false },
	{ key: 'action_by', label: 'Action By', style: {}, isSort: false },
	{ key: 'status', label: 'Status', style: {}, isSort: true },
	{ key: 'user', label: 'User', style: {}, isSort: false },
	{ key: 'type', label: 'Type', style: {}, isSort: false },
];

const mockItem = {
	id: 'h-1',
	type: 1,
	status: 2,
	created_at: '2024-01-01T10:00:00Z',
	action_at: '2024-01-01T10:00:00Z',
	action_by_user_details: {
		nickname: 'admin',
		email: 'admin@example.com',
	},
	user_details: {
		uuid: 'user-uuid-1',
		nickname: 'user1',
		name: 'User One',
		email: 'user1@example.com',
		profile_image: 'https://example.com/profile.jpg',
		is_avatar: false,
	},
};

const rejectedItem = {
	...mockItem,
	id: 'h-2',
	status: 3,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UserRequestsHistoryTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Table structure ──────────────────────────────────────────────────────
	describe('Table structure', () => {
		it('renders a table element', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[]} />);
			expect(screen.getByRole('table')).toBeInTheDocument();
		});

		it('renders a column header for each entry in columns prop', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[]} />);
			const headers = screen.getAllByRole('columnheader');
			expect(headers).toHaveLength(mockColumns.length);
		});

		it('renders the correct label text for each column header', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[]} />);
			mockColumns.forEach(({ label }) => {
				expect(screen.getByText(label)).toBeInTheDocument();
			});
		});

		it('renders an empty table with only one column when columns is empty', () => {
			render(<UserRequestsHistoryTable columns={[]} data={[]} />);
			expect(screen.queryAllByRole('columnheader')).toHaveLength(0);
		});
	});

	// ─── Empty data state ─────────────────────────────────────────────────────
	describe('Empty data', () => {
		it('shows "No data found" message when data array is empty', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[]} />);
			expect(screen.getByText('No data found')).toBeInTheDocument();
		});

		it('does not render any data rows when data is empty', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[]} />);
			expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
			expect(screen.queryByTestId('render-badge')).not.toBeInTheDocument();
		});
	});

	// ─── Populated data ───────────────────────────────────────────────────────
	describe('Populated data', () => {
		it('renders one row per item in the data array', () => {
			const data = [mockItem, { ...mockItem, id: 'h-2' }] as any[];
			render(<UserRequestsHistoryTable columns={mockColumns} data={data} />);
			expect(screen.getAllByTestId('render-badge')).toHaveLength(2);
		});

		it('does not show "No data found" when data has items', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.queryByText('No data found')).not.toBeInTheDocument();
		});
	});

	// ─── action_at column ─────────────────────────────────────────────────────
	describe('action_at column', () => {
		it('renders the formatted date when action_at is present', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByText('Jan 01, 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('calls dayjs with the action_at value', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(dayjs).toHaveBeenCalledWith('2024-01-01T10:00:00Z');
		});

		it('renders "-" when action_at is absent', () => {
			const itemWithoutDate = { ...mockItem, action_at: undefined } as any;
			render(<UserRequestsHistoryTable columns={mockColumns} data={[itemWithoutDate]} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});

		it('renders "-" when action_at is null', () => {
			const itemWithNullDate = { ...mockItem, action_at: null } as any;
			render(<UserRequestsHistoryTable columns={mockColumns} data={[itemWithNullDate]} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});
	});

	// ─── action_by column ─────────────────────────────────────────────────────
	describe('action_by_user_details column', () => {
		it('shows @nickname when nickname is present', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByText('@admin')).toBeInTheDocument();
		});

		it('shows email when nickname is absent', () => {
			const itemNoNickname = {
				...mockItem,
				action_by_user_details: { nickname: '', email: 'admin@example.com' },
			} as any;
			render(<UserRequestsHistoryTable columns={mockColumns} data={[itemNoNickname]} />);
			expect(screen.getByText('admin@example.com')).toBeInTheDocument();
		});

		it('does not render @prefix when falling back to email', () => {
			const itemNoNickname = {
				...mockItem,
				action_by_user_details: { nickname: '', email: 'admin@example.com' },
			} as any;
			render(<UserRequestsHistoryTable columns={mockColumns} data={[itemNoNickname]} />);
			expect(screen.queryByText('@admin@example.com')).not.toBeInTheDocument();
		});
	});

	// ─── Status column ────────────────────────────────────────────────────────
	describe('Status column', () => {
		it('shows "Approved" when status is 2', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByText('Approved')).toBeInTheDocument();
		});

		it('shows "Rejected" when status is 3', () => {
			render(
				<UserRequestsHistoryTable columns={mockColumns} data={[rejectedItem] as any[]} />,
			);
			expect(screen.getByText('Rejected')).toBeInTheDocument();
		});

		it('shows "Approved" when status is neither 2 nor 3', () => {
			const otherStatusItem = { ...mockItem, status: 1 } as any;
			render(<UserRequestsHistoryTable columns={mockColumns} data={[otherStatusItem]} />);
			expect(screen.getByText('Approved')).toBeInTheDocument();
		});

		it('applies approved CSS classes when status is 2', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			const badge = screen.getByText('Approved');
			expect(badge).toHaveClass('bg-l10-info');
			expect(badge).toHaveClass('text-primary');
			expect(badge).toHaveClass('border-info-subtle');
		});

		it('applies rejected CSS classes when status is 3', () => {
			render(
				<UserRequestsHistoryTable columns={mockColumns} data={[rejectedItem] as any[]} />,
			);
			const badge = screen.getByText('Rejected');
			expect(badge).toHaveClass('bg-l10-danger');
			expect(badge).toHaveClass('text-danger');
			expect(badge).toHaveClass('border-danger-subtle');
		});

		it('does not apply rejected classes to an approved item', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			const badge = screen.getByText('Approved');
			expect(badge).not.toHaveClass('bg-l10-danger');
			expect(badge).not.toHaveClass('text-danger');
		});

		it('does not apply approved classes to a rejected item', () => {
			render(
				<UserRequestsHistoryTable columns={mockColumns} data={[rejectedItem] as any[]} />,
			);
			const badge = screen.getByText('Rejected');
			expect(badge).not.toHaveClass('bg-l10-info');
			expect(badge).not.toHaveClass('text-primary');
		});
	});

	// ─── user_details column ──────────────────────────────────────────────────
	describe('user_details column', () => {
		it('renders the user full name', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByText('User One')).toBeInTheDocument();
		});

		it('renders @nickname for the user', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByText('@user1')).toBeInTheDocument();
		});

		it('calls validateAvatar with is_avatar and profile_image', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(validateAvatar).toHaveBeenCalledWith(false, 'https://example.com/profile.jpg');
		});

		it('passes the validateAvatar return value as Avatar src', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://avatar.url/test.jpg');
		});

		it('renders Avatar component for each data row', () => {
			const data = [mockItem, { ...mockItem, id: 'h-2' }] as any[];
			render(<UserRequestsHistoryTable columns={mockColumns} data={data} />);
			expect(screen.getAllByTestId('avatar')).toHaveLength(2);
		});
	});

	// ─── type column (RenderBadge) ────────────────────────────────────────────
	describe('type column (RenderBadge)', () => {
		it('renders RenderBadge for each row', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByTestId('render-badge')).toBeInTheDocument();
		});

		it('passes the correct type value to RenderBadge', () => {
			render(<UserRequestsHistoryTable columns={mockColumns} data={[mockItem] as any[]} />);
			expect(screen.getByTestId('render-badge').dataset.type).toBe('1');
		});

		it('passes different type values for each row', () => {
			const data = [mockItem, { ...mockItem, id: 'h-2', type: 2 }] as any[];
			render(<UserRequestsHistoryTable columns={mockColumns} data={data} />);
			const badges = screen.getAllByTestId('render-badge');
			expect(badges[0].dataset.type).toBe('1');
			expect(badges[1].dataset.type).toBe('2');
		});
	});

	// ─── Multiple rows ────────────────────────────────────────────────────────
	describe('Multiple rows with mixed statuses', () => {
		it('renders both Approved and Rejected labels in the same table', () => {
			render(
				<UserRequestsHistoryTable
					columns={mockColumns}
					data={[mockItem, rejectedItem] as any[]}
				/>,
			);
			expect(screen.getByText('Approved')).toBeInTheDocument();
			expect(screen.getByText('Rejected')).toBeInTheDocument();
		});

		it('calls validateAvatar once per row', () => {
			const data = [mockItem, { ...mockItem, id: 'h-2' }] as any[];
			render(<UserRequestsHistoryTable columns={mockColumns} data={data} />);
			expect(validateAvatar).toHaveBeenCalledTimes(2);
		});
	});
});
