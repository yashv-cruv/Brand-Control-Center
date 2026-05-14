import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ListItemCard } from '../ListSidebar/ListItemCard';

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children, className, onClick }: any) => (
		<div data-testid='card' className={className} onClick={onClick}>
			{children}
		</div>
	),
	CardBody: ({ children, className }: any) => (
		<div data-testid='card-body' className={className}>
			{children}
		</div>
	),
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

vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: any) => <div data-testid='dropdown'>{children}</div>,
	DropdownToggle: ({ children }: any) => <div data-testid='dropdown-toggle'>{children}</div>,
	DropdownMenu: ({ children }: any) => <div data-testid='dropdown-menu'>{children}</div>,
	DropdownItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('../ListSidebar/ListIcon', () => ({
	__esModule: true,
	ListIcon: ({ variant }: any) => <div data-testid={`list-icon-${variant}`} />,
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ListItemCard', () => {
	const defaultProps = {
		item: { id: 'list-1', title: 'My Custom List' },
		isActive: false,
		variant: 'custom' as const,
		menuAction: vi.fn(),
		canEdit: true,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders the list title', () => {
		render(<ListItemCard {...defaultProps} />);
		expect(screen.getByText('My Custom List')).toBeInTheDocument();
	});

	it('applies active border class when isActive is true', () => {
		render(<ListItemCard {...defaultProps} isActive={true} />);
		const card = screen.getByTestId('card');
		expect(card.className).toContain('border-blue-900');
	});

	it('applies inactive border class when isActive is false', () => {
		render(<ListItemCard {...defaultProps} isActive={false} />);
		const card = screen.getByTestId('card');
		expect(card.className).toContain('border-gray-300');
	});

	it('shows action button only for "custom" variant', () => {
		render(<ListItemCard {...defaultProps} variant='custom' />);
		expect(screen.getByTestId('dropdown')).toBeInTheDocument();
	});

	it('hides action button for "all" variant', () => {
		render(<ListItemCard {...defaultProps} variant='all' />);
		expect(screen.queryByTestId('dropdown')).not.toBeInTheDocument();
	});

	it('hides action button for "blocked" variant', () => {
		render(<ListItemCard {...defaultProps} variant='blocked' />);
		expect(screen.queryByTestId('dropdown')).not.toBeInTheDocument();
	});

	it('calls menuAction with "edit" when Edit List button is clicked', () => {
		const menuAction = vi.fn();
		render(<ListItemCard {...defaultProps} menuAction={menuAction} />);
		fireEvent.click(screen.getByText('Edit List'));
		expect(menuAction).toHaveBeenCalledWith('edit');
	});

	it('disables Edit List button when canEdit is false', () => {
		render(<ListItemCard {...defaultProps} canEdit={false} />);
		expect(screen.getByText('Edit List').closest('button')).toBeDisabled();
	});

	it('renders list icon with correct variant', () => {
		render(<ListItemCard {...defaultProps} variant='blocked' />);
		expect(screen.getByTestId('list-icon-blocked')).toBeInTheDocument();
	});
});
