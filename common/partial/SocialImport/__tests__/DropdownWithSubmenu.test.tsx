import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-jss', () => ({
	createUseStyles: () => () => ({
		dropdownContainer: 'dropdownContainer',
		dropdown: 'dropdown',
		input: 'input',
		list: 'list',
		listItem: 'listItem',
		submenuButton: 'submenuButton',
		submenuContainer: 'submenuContainer',
		selectedItem: 'selectedItem',
		noDataFound: 'noDataFound',
		searchIcon: 'searchIcon',
		searchInput: 'searchInput',
	}),
}));

vi.mock('@styles/colors', () => ({
	COLORS: { white: '#fff', light100: '#f8f9fa', gray600: '#868e96' },
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, style, className }: any) => (
		<button onClick={onClick} disabled={isDisable} style={style} className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label, id, className }: any) => (
		<div className={className}>
			{label && <label htmlFor={id}>{label}</label>}
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ value, onChange, type, placeholder, className }: any) => (
		<input
			value={value ?? ''}
			onChange={onChange}
			type={type || 'text'}
			placeholder={placeholder}
			className={className}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	default: ({ children, className }: any) => <div className={className}>{children}</div>,
	InputGroupText: ({ children, className }: any) => <span className={className}>{children}</span>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ className }: any) => <span data-testid='spinner' className={className} />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, size, className }: any) => (
		<span data-testid={`icon-${icon}`} className={className} />
	),
}));

import DropdownWithSubmenu from '../DropdownWithSubmenu';

const makeOptions = (overrides: any[] = []) =>
	overrides.length
		? overrides
		: [
				{ id: 1, name: 'Community A', subOptions: [{ id: 'g1', name: 'Group 1' }] },
				{ id: 2, name: 'Community B', subOptions: [] },
				{ id: 3, name: 'Community C', subOptions: [{ id: 'g2', name: 'Group 2' }] },
			];

const defaultProps = {
	optionsItems: makeOptions(),
	kind: 'Communities',
	onSetSelectId: vi.fn(),
	onSelectedOption: vi.fn(),
	onSelectedItem: vi.fn(),
	onSelectSubMenuLoopId: vi.fn(),
};

describe('DropdownWithSubmenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── initial state ────────────────────────────────────────────────────────
	it('renders the toggle button with "All Communities" by default', () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		expect(screen.getByText('All Communities')).toBeInTheDocument();
	});

	it('renders the toggle button with "All Groups" when kind is Groups', () => {
		render(<DropdownWithSubmenu {...defaultProps} kind='Groups' optionsItems={[]} />);
		expect(screen.getByText('All Groups')).toBeInTheDocument();
	});

	it('shows defaultSelectedName in button when provided', () => {
		render(<DropdownWithSubmenu {...defaultProps} defaultSelectedName='My Community' />);
		expect(screen.getByText('My Community')).toBeInTheDocument();
	});

	it('does not render the dropdown list initially', () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		expect(screen.queryByText('Community A')).not.toBeInTheDocument();
	});

	it('shows the KeyboardArrowDown icon when dropdown is closed', () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		expect(screen.getByTestId('icon-KeyboardArrowDown')).toBeInTheDocument();
	});

	// ─── open / close ─────────────────────────────────────────────────────────
	it('opens the dropdown list when the button is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getByText('Community A')).toBeInTheDocument();
		expect(screen.getByText('Community B')).toBeInTheDocument();
	});

	it('shows KeyboardArrowUp icon when dropdown is open', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getByTestId('icon-KeyboardArrowUp')).toBeInTheDocument();
	});

	it('closes the dropdown when the button is clicked again', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getByText('Community A')).toBeInTheDocument();
		await userEvent.click(screen.getByRole('button'));
		expect(screen.queryByText('Community A')).not.toBeInTheDocument();
	});

	// ─── search filter ────────────────────────────────────────────────────────
	it('renders a search input when dropdown is open', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getByPlaceholderText('Search community')).toBeInTheDocument();
	});

	it('filters list items based on search term', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.type(screen.getByPlaceholderText('Search community'), 'B');
		expect(screen.queryByText('Community A')).not.toBeInTheDocument();
		expect(screen.getByText('Community B')).toBeInTheDocument();
	});

	it('shows "No data found" when search yields no results', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.type(screen.getByPlaceholderText('Search community'), 'ZZZNOMATCH');
		expect(screen.getByText('No data found')).toBeInTheDocument();
	});

	it('renders search placeholder for Groups kind', async () => {
		render(
			<DropdownWithSubmenu
				{...defaultProps}
				kind='Groups'
				optionsItems={[{ id: 1, name: 'Group A', subOptions: [] }]}
			/>,
		);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getByPlaceholderText('Search group')).toBeInTheDocument();
	});

	// ─── item selection ───────────────────────────────────────────────────────
	it('calls onSetSelectId with item id when a Community item is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community B'));
		expect(defaultProps.onSetSelectId).toHaveBeenCalledWith(2);
	});

	it('calls onSelectedItem with item name when a Community item is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community B'));
		expect(defaultProps.onSelectedItem).toHaveBeenCalledWith('Community B');
	});

	it('closes dropdown and calls handlers when a Groups item is clicked', async () => {
		render(
			<DropdownWithSubmenu
				{...defaultProps}
				kind='Groups'
				optionsItems={[{ id: 5, name: 'Group X', subOptions: [] }]}
			/>,
		);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Group X'));
		expect(defaultProps.onSelectedItem).toHaveBeenCalledWith('Group X');
		// After selecting a group item the dropdown closes — search input disappears
		expect(screen.queryByPlaceholderText('Search group')).not.toBeInTheDocument();
	});

	// ─── submenu ──────────────────────────────────────────────────────────────
	it('shows KeyboardArrowRight icon for items with subOptions', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		expect(screen.getAllByTestId('icon-KeyboardArrowRight').length).toBeGreaterThan(0);
	});

	it('opens submenu when a Community item with subOptions is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		expect(screen.getByText('Group 1')).toBeInTheDocument();
	});

	it('shows submenu search input when submenu is open', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		expect(screen.getByPlaceholderText('Search group')).toBeInTheDocument();
	});

	it('calls onSelectedOption with subOption name when a submenu item is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		await userEvent.click(screen.getByText('Group 1'));
		expect(defaultProps.onSelectedOption).toHaveBeenCalledWith('Group 1');
	});

	it('calls onSelectSubMenuLoopId with subOption id when submenu item is clicked', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		await userEvent.click(screen.getByText('Group 1'));
		expect(defaultProps.onSelectSubMenuLoopId).toHaveBeenCalledWith('g1');
	});

	it('closes dropdown after selecting a submenu item', async () => {
		render(<DropdownWithSubmenu {...defaultProps} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		await userEvent.click(screen.getByText('Group 1'));
		expect(screen.queryByText('Community A')).not.toBeInTheDocument();
	});

	// ─── disabled state ───────────────────────────────────────────────────────
	it('disables the button when optionsItems is empty and kind is Groups', () => {
		render(<DropdownWithSubmenu {...defaultProps} kind='Groups' optionsItems={[]} />);
		expect(screen.getByRole('button')).toBeDisabled();
	});

	it('does not disable the button when kind is Communities and options is empty', () => {
		render(<DropdownWithSubmenu {...defaultProps} optionsItems={[]} />);
		expect(screen.getByRole('button')).not.toBeDisabled();
	});

	// ─── loading spinner ──────────────────────────────────────────────────────
	it('shows a spinner when isLoopLoading is true and selected item has subOptions', async () => {
		render(<DropdownWithSubmenu {...defaultProps} isLoopLoading={true} />);
		await userEvent.click(screen.getByRole('button'));
		await userEvent.click(screen.getByText('Community A'));
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});
});
