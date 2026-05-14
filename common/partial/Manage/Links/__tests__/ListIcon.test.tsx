import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ListIcon } from '../ListSidebar/ListIcon';

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className, color }: { icon: string; className?: string; color?: string }) => (
		<span data-testid={`icon-${icon}`} data-color={color} className={className}>
			{icon}
		</span>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ListIcon', () => {
	describe('variant rendering', () => {
		it('renders Link icon for "all" variant', () => {
			render(<ListIcon variant='all' />);
			expect(screen.getByTestId('icon-Link')).toBeInTheDocument();
		});

		it('renders Block icon for "blocked" variant', () => {
			render(<ListIcon variant='blocked' />);
			expect(screen.getByTestId('icon-Block')).toBeInTheDocument();
		});

		it('renders Block icon for "blocked-domains" variant', () => {
			render(<ListIcon variant='blocked-domains' />);
			expect(screen.getByTestId('icon-Block')).toBeInTheDocument();
		});

		it('renders Link icon for "custom" variant', () => {
			render(<ListIcon variant='custom' />);
			expect(screen.getByTestId('icon-Link')).toBeInTheDocument();
		});

		it('defaults to "all" variant and renders Link icon when no variant provided', () => {
			render(<ListIcon />);
			expect(screen.getByTestId('icon-Link')).toBeInTheDocument();
		});
	});

	describe('danger color for blocked variants', () => {
		it('applies danger color for "blocked" variant', () => {
			render(<ListIcon variant='blocked' />);
			expect(screen.getByTestId('icon-Block')).toHaveAttribute('data-color', 'danger');
		});

		it('applies danger color for "blocked-domains" variant', () => {
			render(<ListIcon variant='blocked-domains' />);
			expect(screen.getByTestId('icon-Block')).toHaveAttribute('data-color', 'danger');
		});

		it('applies primary color for "all" variant', () => {
			render(<ListIcon variant='all' />);
			expect(screen.getByTestId('icon-Link')).toHaveAttribute('data-color', 'primary');
		});

		it('applies primary color for "custom" variant', () => {
			render(<ListIcon variant='custom' />);
			expect(screen.getByTestId('icon-Link')).toHaveAttribute('data-color', 'primary');
		});
	});
});
