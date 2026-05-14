import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ActionButtons from '../ActionButtons ';

// ─── Button mock ──────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		color,
		isLight,
		isLink,
		type,
	}: {
		children?: React.ReactNode;
		color?: string;
		isLight?: boolean;
		isLink?: boolean;
		type?: string;
	}) => (
		<button
			type={(type as any) || 'button'}
			data-color={color}
			data-light={String(!!isLight)}
			data-link={String(!!isLink)}>
			{children}
		</button>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ActionButtons', () => {
	it('renders three action buttons', () => {
		render(<ActionButtons />);
		expect(screen.getAllByRole('button')).toHaveLength(3);
	});

	it('renders an "Approve" button', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Approve')).toBeInTheDocument();
	});

	it('renders a "Move" button', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Move')).toBeInTheDocument();
	});

	it('renders a "Reject" button', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Reject')).toBeInTheDocument();
	});

	it('Approve button has color "info"', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Approve')).toHaveAttribute('data-color', 'info');
	});

	it('Move button is light variant', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Move')).toHaveAttribute('data-light', 'true');
	});

	it('Reject button is link variant', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Reject')).toHaveAttribute('data-link', 'true');
	});

	it('Reject button has color "danger"', () => {
		render(<ActionButtons />);
		expect(screen.getByText('Reject')).toHaveAttribute('data-color', 'danger');
	});
});
