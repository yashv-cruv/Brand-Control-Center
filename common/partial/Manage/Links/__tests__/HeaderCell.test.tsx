import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { HeaderCell } from '../ListContent/LinksTable/HeaderCell';
import { DEFAULT_CONFIG } from '../constants';

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({ checked, onChange, className }: any) => (
		<input
			type='checkbox'
			data-testid='select-all-checkbox'
			checked={checked}
			className={className}
			onChange={onChange}
		/>
	),
}));

vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	__esModule: true,
	default: ({ sortDir }: { sortDir?: string | null }) => (
		<span data-testid='custom-sort' data-dir={sortDir ?? ''} />
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeConfig = (overrides: Partial<any> = {}) => ({
	...DEFAULT_CONFIG,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('HeaderCell', () => {
	const mockHandleSelectAll = vi.fn();
	const mockHandleUpdateConfig = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('selection column', () => {
		it('renders checkbox for selection column', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'selection', label: '' }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			expect(screen.getByTestId('select-all-checkbox')).toBeInTheDocument();
		});

		it('checkbox is checked when isAllSelected is true', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'selection', label: '' }}
								paginationConfig={makeConfig()}
								isAllSelected={true}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			expect(screen.getByTestId('select-all-checkbox')).toBeChecked();
		});

		it('calls handleSelectAll when checkbox is changed', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'selection', label: '' }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			fireEvent.click(screen.getByTestId('select-all-checkbox'));
			expect(mockHandleSelectAll).toHaveBeenCalled();
		});
	});

	describe('regular label columns', () => {
		it('renders column label text', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'url', label: 'URL' }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			expect(screen.getByText('URL')).toBeInTheDocument();
		});

		it('does not render sort icon for non-sortable columns', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'url', label: 'URL' }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			expect(screen.queryByTestId('custom-sort')).not.toBeInTheDocument();
		});

		it('renders sort icon for sortable columns', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'posts_count', label: 'Posts', sort: true }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			expect(screen.getByTestId('custom-sort')).toBeInTheDocument();
		});
	});

	describe('sort interaction', () => {
		it('sets sortBy and sortDir to "asc" on first click of sortable column', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'posts_count', label: 'Posts', sort: true }}
								paginationConfig={makeConfig({ sortBy: null, sortDir: null })}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			fireEvent.click(screen.getByRole('columnheader'));
			expect(mockHandleUpdateConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'posts_count', sortDir: 'asc' }),
			);
		});

		it('changes sortDir from "asc" to "desc" on second click of same column', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'posts_count', label: 'Posts', sort: true }}
								paginationConfig={makeConfig({
									sortBy: 'posts_count',
									sortDir: 'asc',
								})}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			fireEvent.click(screen.getByRole('columnheader'));
			expect(mockHandleUpdateConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: 'posts_count', sortDir: 'desc' }),
			);
		});

		it('resets sort to null on third click (already desc)', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'posts_count', label: 'Posts', sort: true }}
								paginationConfig={makeConfig({
									sortBy: 'posts_count',
									sortDir: 'desc',
								})}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			fireEvent.click(screen.getByRole('columnheader'));
			expect(mockHandleUpdateConfig).toHaveBeenCalledWith(
				expect.objectContaining({ sortBy: null, sortDir: null }),
			);
		});

		it('does not call handleUpdateConfig for non-sortable column click', () => {
			render(
				<table>
					<thead>
						<tr>
							<HeaderCell
								column={{ key: 'url', label: 'URL' }}
								paginationConfig={makeConfig()}
								isAllSelected={false}
								handleSelectAll={mockHandleSelectAll}
								handleUpdateConfig={mockHandleUpdateConfig}
							/>
						</tr>
					</thead>
				</table>,
			);
			fireEvent.click(screen.getByRole('columnheader'));
			expect(mockHandleUpdateConfig).not.toHaveBeenCalled();
		});
	});
});
