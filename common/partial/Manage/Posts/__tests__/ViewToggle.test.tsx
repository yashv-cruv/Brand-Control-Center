import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ViewToggle } from '../ViewToggle';

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className }: { icon: string; className?: string }) => (
		<span data-testid={`icon-${icon}`}>{icon}</span>
	),
}));

// ─── Button mock ──────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isActive,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isActive?: boolean;
		isLink?: boolean;
		className?: string;
	}) => (
		<button
			data-testid={isActive ? 'view-btn-active' : 'view-btn-inactive'}
			data-active={String(isActive)}
			className={className}
			onClick={onClick}>
			{children}
		</button>
	),
	ButtonGroup: ({
		children,
		ariaLabel,
	}: {
		children: React.ReactNode;
		ariaLabel?: string;
		className?: string;
	}) => (
		<div data-testid='button-group' aria-label={ariaLabel}>
			{children}
		</div>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ViewToggle', () => {
	const mockHandleViewChange = vi.fn();

	const defaultProps = {
		isGridView: false,
		handleViewChange: mockHandleViewChange,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders without crashing', () => {
			const { container } = render(<ViewToggle {...defaultProps} />);
			expect(container).toBeTruthy();
		});

		it('renders a ButtonGroup with aria-label "view-toggle"', () => {
			render(<ViewToggle {...defaultProps} />);
			const group = screen.getByTestId('button-group');
			expect(group).toBeInTheDocument();
			expect(group.getAttribute('aria-label')).toBe('view-toggle');
		});

		it('renders list (ListAlt) icon', () => {
			render(<ViewToggle {...defaultProps} />);
			expect(screen.getByTestId('icon-ListAlt')).toBeInTheDocument();
		});

		it('renders grid (GridView) icon', () => {
			render(<ViewToggle {...defaultProps} />);
			expect(screen.getByTestId('icon-GridView')).toBeInTheDocument();
		});

		it('renders two buttons', () => {
			render(<ViewToggle {...defaultProps} />);
			expect(screen.getAllByRole('button')).toHaveLength(2);
		});
	});

	// ─── Active state ─────────────────────────────────────────────────────────
	describe('Active state', () => {
		it('list button is active when isGridView is false', () => {
			render(<ViewToggle {...defaultProps} isGridView={false} />);
			const activeButtons = screen.getAllByTestId('view-btn-active');
			// List button (first) is active when not grid view
			expect(activeButtons.length).toBeGreaterThan(0);
			const listBtn = screen.getAllByRole('button')[0];
			expect(listBtn.getAttribute('data-active')).toBe('true');
		});

		it('grid button is active when isGridView is true', () => {
			render(<ViewToggle {...defaultProps} isGridView={true} />);
			const gridBtn = screen.getAllByRole('button')[1];
			expect(gridBtn.getAttribute('data-active')).toBe('true');
		});

		it('list button is inactive when isGridView is true', () => {
			render(<ViewToggle {...defaultProps} isGridView={true} />);
			const listBtn = screen.getAllByRole('button')[0];
			expect(listBtn.getAttribute('data-active')).toBe('false');
		});

		it('grid button is inactive when isGridView is false', () => {
			render(<ViewToggle {...defaultProps} isGridView={false} />);
			const gridBtn = screen.getAllByRole('button')[1];
			expect(gridBtn.getAttribute('data-active')).toBe('false');
		});
	});

	// ─── Interactions ─────────────────────────────────────────────────────────
	describe('Interactions', () => {
		it('calls handleViewChange with "grid" when grid button is clicked in list view', () => {
			render(<ViewToggle {...defaultProps} isGridView={false} />);
			const gridBtn = screen.getAllByRole('button')[1];
			fireEvent.click(gridBtn);
			expect(mockHandleViewChange).toHaveBeenCalledWith('grid');
		});

		it('calls handleViewChange with "list" when list button is clicked in grid view', () => {
			render(<ViewToggle {...defaultProps} isGridView={true} />);
			const listBtn = screen.getAllByRole('button')[0];
			fireEvent.click(listBtn);
			expect(mockHandleViewChange).toHaveBeenCalledWith('list');
		});

		it('does not call handleViewChange when list button is clicked while already in list view', () => {
			render(<ViewToggle {...defaultProps} isGridView={false} />);
			const listBtn = screen.getAllByRole('button')[0];
			fireEvent.click(listBtn);
			expect(mockHandleViewChange).not.toHaveBeenCalled();
		});

		it('does not call handleViewChange when grid button is clicked while already in grid view', () => {
			render(<ViewToggle {...defaultProps} isGridView={true} />);
			const gridBtn = screen.getAllByRole('button')[1];
			fireEvent.click(gridBtn);
			expect(mockHandleViewChange).not.toHaveBeenCalled();
		});
	});
});
