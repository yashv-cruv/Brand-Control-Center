import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ListSidebar } from '../ListSidebar/ListSidebar';
import { DEFAULT_CONFIG } from '../constants';

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children, className }: any) => (
		<div data-testid='card' className={className}>
			{children}
		</div>
	),
	CardBody: ({ children }: any) => <div data-testid='card-body'>{children}</div>,
	CardHeader: ({ children }: any) => <div data-testid='card-header'>{children}</div>,
	CardLabel: ({ children }: any) => <div>{children}</div>,
	CardTitle: ({ children }: any) => <h4>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick, isDisable, icon }: any) => (
		<button
			data-testid={icon ? `button-${icon}` : 'button'}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/forms/SearchInput', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder, id }: any) => (
		<input
			data-testid='search-input'
			id={id}
			value={value}
			placeholder={placeholder}
			onChange={(e) => onChange(e.target.value)}
		/>
	),
}));

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({ isOpen, onClose }: any) =>
		isOpen ? (
			<div data-testid='delete-modal'>
				<button data-testid='modal-close' onClick={onClose}>
					Close
				</button>
			</div>
		) : null,
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: { deleteLinksList: { title: 'Delete List' } },
}));

vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: ({ title }: any) => <div data-testid='no-results'>{title}</div>,
}));

vi.mock('../ListSidebar/ListItemCard', () => ({
	__esModule: true,
	ListItemCard: ({ item, isActive, menuAction, canEdit, onClick }: any) => (
		<div data-testid={`list-item-${item.id}`} data-active={String(isActive)} onClick={onClick}>
			<span>{item.title}</span>
			<button data-testid={`edit-${item.id}`} onClick={() => menuAction('edit')}>
				Edit
			</button>
		</div>
	),
}));

vi.mock('../ListFormDrawer', () => ({
	__esModule: true,
	default: ({ open, mode }: any) => (open ? <div data-testid={`form-drawer-${mode}`} /> : null),
}));

vi.mock('../helpers', () => ({
	__esModule: true,
	identifyVariant: vi.fn(() => 'custom'),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeList = (overrides: Partial<any> = {}): any => ({
	id: 'list-1',
	name: 'My List',
	is_default: false,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ListSidebar', () => {
	const defaultProps = {
		data: [
			makeList({ id: 'list-1', name: 'My Custom List' }),
			makeList({ id: 'list-2', name: 'Another List' }),
		],
		activeItem: null,
		queryState: { ...DEFAULT_CONFIG },
		handleSelectItem: vi.fn(),
		updatePagination: vi.fn(),
		refetchLists: vi.fn(),
		canCreateList: true,
		canEditList: true,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('list rendering', () => {
		it('renders all list items', () => {
			render(<ListSidebar {...defaultProps} />);
			expect(screen.getByTestId('list-item-list-1')).toBeInTheDocument();
			expect(screen.getByTestId('list-item-list-2')).toBeInTheDocument();
		});

		it('renders list titles', () => {
			render(<ListSidebar {...defaultProps} />);
			expect(screen.getByText('My Custom List')).toBeInTheDocument();
			expect(screen.getByText('Another List')).toBeInTheDocument();
		});

		it('marks the active item correctly', () => {
			render(
				<ListSidebar
					{...defaultProps}
					activeItem={makeList({ id: 'list-1', name: 'My Custom List' })}
				/>,
			);
			expect(screen.getByTestId('list-item-list-1')).toHaveAttribute('data-active', 'true');
			expect(screen.getByTestId('list-item-list-2')).toHaveAttribute('data-active', 'false');
		});

		it('calls handleSelectItem when a list item is clicked', () => {
			const handleSelectItem = vi.fn();
			render(<ListSidebar {...defaultProps} handleSelectItem={handleSelectItem} />);
			fireEvent.click(screen.getByTestId('list-item-list-1'));
			expect(handleSelectItem).toHaveBeenCalled();
		});
	});

	describe('search functionality', () => {
		it('filters list items based on search input', () => {
			render(<ListSidebar {...defaultProps} />);
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'Another' },
			});
			expect(screen.queryByTestId('list-item-list-1')).not.toBeInTheDocument();
			expect(screen.getByTestId('list-item-list-2')).toBeInTheDocument();
		});

		it('shows no results state when search has no matches', () => {
			render(<ListSidebar {...defaultProps} />);
			fireEvent.change(screen.getByTestId('search-input'), {
				target: { value: 'xyz-no-match' },
			});
			expect(screen.getByTestId('no-results')).toBeInTheDocument();
		});

		it('shows all items when search is cleared', () => {
			render(<ListSidebar {...defaultProps} />);
			const input = screen.getByTestId('search-input');
			fireEvent.change(input, { target: { value: 'Another' } });
			fireEvent.change(input, { target: { value: '' } });
			expect(screen.getByTestId('list-item-list-1')).toBeInTheDocument();
			expect(screen.getByTestId('list-item-list-2')).toBeInTheDocument();
		});
	});

	describe('New List button', () => {
		it('renders New List button', () => {
			render(<ListSidebar {...defaultProps} />);
			expect(screen.getByText('New List')).toBeInTheDocument();
		});

		it('disables New List button when canCreateList is false', () => {
			render(<ListSidebar {...defaultProps} canCreateList={false} />);
			expect(screen.getByText('New List').closest('button')).toBeDisabled();
		});

		it('opens create form drawer when New List is clicked', () => {
			render(<ListSidebar {...defaultProps} />);
			fireEvent.click(screen.getByText('New List'));
			expect(screen.getByTestId('form-drawer-create')).toBeInTheDocument();
		});
	});

	describe('edit list action', () => {
		it('opens edit form drawer when edit action is triggered on a list item', () => {
			render(<ListSidebar {...defaultProps} />);
			fireEvent.click(screen.getByTestId('edit-list-1'));
			expect(screen.getByTestId('form-drawer-edit')).toBeInTheDocument();
		});
	});
});
