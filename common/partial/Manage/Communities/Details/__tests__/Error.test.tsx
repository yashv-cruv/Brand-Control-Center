import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Error from '../Error';

// ─── Next.js mocks ────────────────────────────────────────────────────────────
vi.mock('next/head', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('next/link', () => ({
	__esModule: true,
	default: ({ children, href }: { children: React.ReactNode; href: string }) => (
		<a href={href}>{children}</a>
	),
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: vi.fn((path: string) => `/${path}`),
	useBrandRouter: () => ({ push: vi.fn() }),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				communities: { path: 'manage/communities' },
			},
		},
	},
}));

// ─── Layout / Bootstrap component mocks ──────────────────────────────────────
vi.mock('@layout/PageWrapper/PageWrapper', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@layout/Page/Page', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Error', () => {
	it('shows "Oops! Community Not Found." heading', () => {
		render(<Error />);
		expect(screen.getByText('Oops! Community Not Found.')).toBeInTheDocument();
	});

	it('shows "Go to Communities" button', () => {
		render(<Error />);
		expect(screen.getByText('Go to Communities')).toBeInTheDocument();
	});

	it('links to the communities page', () => {
		render(<Error />);
		const link = screen.getByRole('link');
		expect(link.getAttribute('href')).toContain('manage/communities');
	});
});
