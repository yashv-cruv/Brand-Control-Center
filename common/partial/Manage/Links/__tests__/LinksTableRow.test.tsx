import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { LinksTableRow } from '../ListContent/LinksTable/LinksTableRow';

// ─── Dependency mocks ─────────────────────────────────────────────────────────
vi.mock('@common/function/dateAndTimeFormatter', () => ({
	__esModule: true,
	formatDate: vi.fn(() => '01 Jan, 2024'),
}));

vi.mock('@common/function/numberFormatter', () => ({
	__esModule: true,
	formatNumberCompact: vi.fn((n: number) => String(n)),
}));

vi.mock('@lib/api/manage-links', () => ({
	__esModule: true,
	downloadBlockedDomainCSVAPI: vi.fn(() => Promise.resolve()),
}));

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: vi.fn((path: string) => `/${path}`),
}));

vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: { subMenu: { posts: { path: 'manage/posts' } } },
	},
}));

vi.mock('../../../../../../helpers', () => ({
	__esModule: true,
	getProperUrl: vi.fn((url: string) => url),
}));

vi.mock('@common/partial/AdCreative/Skeleton', () => ({
	__esModule: true,
	default: ({ type }: any) => <span data-testid={`skeleton-${type}`} />,
}));

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({ checked, onChange }: any) => (
		<input type='checkbox' data-testid='row-checkbox' checked={checked} onChange={onChange} />
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick, isDisable }: any) => (
		<button disabled={isDisable} onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: any) => <div data-testid='dropdown'>{children}</div>,
	DropdownToggle: ({ children }: any) => <div>{children}</div>,
	DropdownMenu: ({ children }: any) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('@common/partial/Manage/Links/ListSidebar', () => ({
	__esModule: true,
	ListIcon: ({ size, variant }: any) => (
		<div data-testid={`list-icon-${variant}`} data-size={size} />
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeRow = (overrides: Partial<any> = {}): any => ({
	id: 'link-1',
	link: 'https://example.com',
	is_blocked: false,
	posts_count: 5,
	in_view_count: 100,
	clicks_count: 10,
	ctr: 10,
	created_at: '2024-01-01',
	updated_at: '2024-01-02',
	link_count: 3,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('LinksTableRow', () => {
	const defaultProps = {
		row: makeRow(),
		variant: 'all' as const,
		checked: false,
		isStatsFetched: true,
		handleSelect: vi.fn(),
		handleAction: vi.fn(),
		canEditLinks: true,
		canDeleteLinks: true,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('row selection', () => {
		it('renders a checkbox', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} />
					</tbody>
				</table>,
			);
			expect(screen.getByTestId('row-checkbox')).toBeInTheDocument();
		});

		it('checkbox is checked when row is selected', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} checked={true} />
					</tbody>
				</table>,
			);
			expect(screen.getByTestId('row-checkbox')).toBeChecked();
		});

		it('calls handleSelect when checkbox is clicked', () => {
			const handleSelect = vi.fn();
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} handleSelect={handleSelect} />
					</tbody>
				</table>,
			);
			fireEvent.click(screen.getByTestId('row-checkbox'));
			expect(handleSelect).toHaveBeenCalledWith(defaultProps.row);
		});
	});

	describe('link rendering', () => {
		it('renders link URL as an anchor tag', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} />
					</tbody>
				</table>,
			);
			const link = screen.getByRole('link', { name: /example\.com/ });
			expect(link).toBeInTheDocument();
			expect(link).toHaveAttribute('href', 'https://example.com');
		});

		it('shows blocked icon when row is blocked', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} row={makeRow({ is_blocked: true })} />
					</tbody>
				</table>,
			);
			expect(screen.getByTestId('list-icon-blocked')).toBeInTheDocument();
		});

		it('does not show blocked icon when row is not blocked', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} row={makeRow({ is_blocked: false })} />
					</tbody>
				</table>,
			);
			expect(screen.queryByTestId('list-icon-blocked')).not.toBeInTheDocument();
		});
	});

	describe('stats rendering', () => {
		it('renders skeleton loaders while stats are loading', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} isStatsFetched={false} />
					</tbody>
				</table>,
			);
			expect(screen.getAllByTestId('skeleton-text').length).toBeGreaterThan(0);
		});

		it('renders posts count when stats are fetched', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow {...defaultProps} row={makeRow({ posts_count: 42 })} />
					</tbody>
				</table>,
			);
			expect(screen.getByText('42')).toBeInTheDocument();
		});

		it('renders hyphen when posts_count is null', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							row={makeRow({
								posts_count: null,
								in_view_count: null,
								clicks_count: null,
								ctr: null,
							})}
						/>
					</tbody>
				</table>,
			);
			const hyphens = screen.getAllByText('-');
			expect(hyphens.length).toBeGreaterThan(0);
		});
	});

	describe('action menu — custom/all variant', () => {
		it('shows "Block link" option when row is not blocked', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={makeRow({ is_blocked: false })}
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Block link')).toBeInTheDocument();
		});

		it('shows "Unblock link" option when row is blocked', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={makeRow({ is_blocked: true })}
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Unblock link')).toBeInTheDocument();
		});

		it('shows "Edit link" option when row is not blocked', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={makeRow({ is_blocked: false })}
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Edit link')).toBeInTheDocument();
		});

		it('calls handleAction with "block" on Block link click', () => {
			const handleAction = vi.fn();
			const row = makeRow({ is_blocked: false });
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={row}
							handleAction={handleAction}
						/>
					</tbody>
				</table>,
			);
			fireEvent.click(screen.getByText('Block link'));
			expect(handleAction).toHaveBeenCalledWith(row, 'block');
		});

		it('calls handleAction with "edit-link" on Edit link click', () => {
			const handleAction = vi.fn();
			const row = makeRow({ is_blocked: false });
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={row}
							handleAction={handleAction}
						/>
					</tbody>
				</table>,
			);
			fireEvent.click(screen.getByText('Edit link'));
			expect(handleAction).toHaveBeenCalledWith(row, 'edit-link');
		});

		it('disables Block link button when canEditLinks is false', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='custom'
							row={makeRow({ is_blocked: false })}
							canEditLinks={false}
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Block link').closest('button')).toBeDisabled();
		});
	});

	describe('action menu — blocked variant', () => {
		it('shows "Unblock Link" for blocked-links tab', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='blocked'
							selectedBlockedTab='blocked-links'
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Unblock Link')).toBeInTheDocument();
		});

		it('shows "Unblock Domain" for blocked-domains tab', () => {
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='blocked'
							selectedBlockedTab='blocked-domains'
						/>
					</tbody>
				</table>,
			);
			expect(screen.getByText('Unblock Domain')).toBeInTheDocument();
		});

		it('calls handleAction with "unblock" for blocked-links tab', () => {
			const handleAction = vi.fn();
			const row = makeRow();
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='blocked'
							selectedBlockedTab='blocked-links'
							row={row}
							handleAction={handleAction}
						/>
					</tbody>
				</table>,
			);
			fireEvent.click(screen.getByText('Unblock Link'));
			expect(handleAction).toHaveBeenCalledWith(row, 'unblock');
		});

		it('calls handleAction with "unblock-domain" for blocked-domains tab', () => {
			const handleAction = vi.fn();
			const row = makeRow();
			render(
				<table>
					<tbody>
						<LinksTableRow
							{...defaultProps}
							variant='blocked'
							selectedBlockedTab='blocked-domains'
							row={row}
							handleAction={handleAction}
						/>
					</tbody>
				</table>,
			);
			fireEvent.click(screen.getByText('Unblock Domain'));
			expect(handleAction).toHaveBeenCalledWith(row, 'unblock-domain');
		});
	});
});
