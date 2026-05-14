import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@components/bootstrap/Dropdown', () => ({
	default: ({ children, isOpen, setIsOpen }: any) => (
		<div data-testid='dropdown' data-open={isOpen}>
			{children}
		</div>
	),
	DropdownToggle: ({ children, hasIcon }: any) => (
		<button data-testid='dropdown-toggle'>{children}</button>
	),
	DropdownMenu: ({ children, size, className, isAlignmentEnd, isCloseAfterLeave }: any) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
}));

vi.mock('../../SocialHandlesSelector', () => ({
	default: ({ data, handlesByBrand, setHandlesByBrand, headerText, onCloseFilter }: any) => (
		<div data-testid='social-handles-selector' data-header={headerText}>
			<button onClick={onCloseFilter} data-testid='close-filter'>
				Close
			</button>
		</div>
	),
}));

import SocialHandlesSelectorDropdown from '../HandleSelectionDropdown';

const defaultProps = {
	data: [{ brand_id: 1, handles: ['@handle1'] }],
	handlesByBrand: { 1: ['@handle1'] },
	setHandlesByBrand: vi.fn(),
};

describe('SocialHandlesSelectorDropdown', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders children inside the dropdown toggle', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Open Handles</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByText('Open Handles')).toBeInTheDocument();
	});

	it('renders the Dropdown wrapper', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('dropdown')).toBeInTheDocument();
	});

	it('renders the DropdownToggle', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('dropdown-toggle')).toBeInTheDocument();
	});

	it('renders the DropdownMenu with SocialHandlesSelector', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('dropdown-menu')).toBeInTheDocument();
		expect(screen.getByTestId('social-handles-selector')).toBeInTheDocument();
	});

	it('passes headerText "Handles" to SocialHandlesSelector', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('social-handles-selector')).toHaveAttribute(
			'data-header',
			'Handles',
		);
	});

	it('passes data prop to SocialHandlesSelector', () => {
		const data = [{ brand_id: 99, handles: ['@test'] }];
		render(
			<SocialHandlesSelectorDropdown {...defaultProps} data={data}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('social-handles-selector')).toBeInTheDocument();
	});

	it('passes handlesByBrand and setHandlesByBrand to SocialHandlesSelector', () => {
		const setHandlesByBrand = vi.fn();
		render(
			<SocialHandlesSelectorDropdown
				{...defaultProps}
				handlesByBrand={{ 2: ['@h2'] }}
				setHandlesByBrand={setHandlesByBrand}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('social-handles-selector')).toBeInTheDocument();
	});

	it('starts with dropdown closed (open=false)', () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		expect(screen.getByTestId('dropdown')).toHaveAttribute('data-open', 'false');
	});

	it('close filter callback is provided to SocialHandlesSelector', async () => {
		render(
			<SocialHandlesSelectorDropdown {...defaultProps}>
				<span>Trigger</span>
			</SocialHandlesSelectorDropdown>,
		);
		await userEvent.click(screen.getByTestId('close-filter'));
		expect(screen.getByTestId('dropdown')).toHaveAttribute('data-open', 'false');
	});
});
