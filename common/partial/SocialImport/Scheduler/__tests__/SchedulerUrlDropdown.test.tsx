import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { hasPermission } from '@common/function/permissionUtils';
import SchedulerUrlDropdown from '../SchedulerUrlDropdown';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Dropdown', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='dropdown'>{children}</div>
	),
	DropdownToggle: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='dropdown-toggle'>{children}</div>
	),
	DropdownMenu: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='dropdown-menu'>{children}</div>
	),
	DropdownItem: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
		<button
			data-testid={`dropdown-item-${String(children).toLowerCase().replace(/\//g, '-')}`}
			onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		isDisable,
		onClick,
	}: {
		children?: React.ReactNode;
		isDisable?: boolean;
		onClick?: () => void;
	}) => (
		<button data-testid='add-url-btn' disabled={isDisable} onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerUrlDropdown', () => {
	const setUrlType = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
	});

	describe('Rendering', () => {
		it('renders the "Add URL" button', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByText('Add URL')).toBeInTheDocument();
		});

		it('renders the RSS/MRSS option', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByText('Add RSS/MRSS')).toBeInTheDocument();
		});

		it('renders the XML option', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByText('Add XML')).toBeInTheDocument();
		});

		it('renders the JSON option', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByText('Add JSON')).toBeInTheDocument();
		});
	});

	describe('Interactions', () => {
		it('calls setUrlType with "rss" when RSS/MRSS option is clicked', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			fireEvent.click(screen.getByText('Add RSS/MRSS'));
			expect(setUrlType).toHaveBeenCalledWith('rss');
		});

		it('calls setUrlType with "xml" when XML option is clicked', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			fireEvent.click(screen.getByText('Add XML'));
			expect(setUrlType).toHaveBeenCalledWith('xml');
		});

		it('calls setUrlType with "json" when JSON option is clicked', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			fireEvent.click(screen.getByText('Add JSON'));
			expect(setUrlType).toHaveBeenCalledWith('json');
		});
	});

	describe('Disabled state', () => {
		it('disables the Add URL button when disabled prop is true', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} disabled={true} />);
			expect(screen.getByTestId('add-url-btn')).toBeDisabled();
		});

		it('disables the Add URL button when hasPermission returns false', () => {
			mockHasPermission.mockReturnValue(false);
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByTestId('add-url-btn')).toBeDisabled();
		});

		it('enables the Add URL button when has permission and disabled is not set', () => {
			render(<SchedulerUrlDropdown setUrlType={setUrlType} />);
			expect(screen.getByTestId('add-url-btn')).not.toBeDisabled();
		});
	});
});
