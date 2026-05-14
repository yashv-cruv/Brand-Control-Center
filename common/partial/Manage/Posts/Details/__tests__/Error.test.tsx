import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Error from '../Error';

// ─── Router mock ──────────────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: vi.fn((path: string) => `/${path}`),
	useBrandRouter: () => ({ push: vi.fn(), generatePath: vi.fn((p: string) => `/${p}`) }),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				posts: { path: 'manage/posts' },
			},
		},
	},
}));

// ─── Layout mocks ─────────────────────────────────────────────────────────────
vi.mock('@layout/Page/Page', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode; container?: string }) => (
		<div data-testid='page'>{children}</div>
	),
}));

vi.mock('@layout/PageWrapper/PageWrapper', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='page-wrapper'>{children}</div>
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode; stretch?: boolean }) => (
		<div data-testid='card'>{children}</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode; color?: string; isLight?: boolean }) => (
		<button data-testid='go-to-posts-btn'>{children}</button>
	),
}));

// ─── next/head mock ───────────────────────────────────────────────────────────
vi.mock('next/head', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({ children, href }: { children: React.ReactNode; href: string }) => (
		<a href={href} data-testid='back-link'>
			{children}
		</a>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Error (Post not found)', () => {
	it('renders without crashing', () => {
		render(<Error />);
		expect(screen.getByTestId('page-wrapper')).toBeInTheDocument();
	});

	it('renders "Oops! Post Not Found." heading', () => {
		render(<Error />);
		expect(screen.getByText('Oops! Post Not Found.')).toBeInTheDocument();
	});

	it('renders "Go to Posts" button', () => {
		render(<Error />);
		expect(screen.getByText('Go to Posts')).toBeInTheDocument();
	});

	it('renders back link pointing to posts page', () => {
		render(<Error />);
		const link = screen.getByTestId('back-link');
		expect(link).toBeInTheDocument();
		expect(link.getAttribute('href')).toContain('manage/posts');
	});

	it('renders page and card wrappers', () => {
		render(<Error />);
		expect(screen.getByTestId('page')).toBeInTheDocument();
		expect(screen.getByTestId('card')).toBeInTheDocument();
	});
});
