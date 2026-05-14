import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import Accordion from '../Accordion';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		className?: string;
	}) => (
		<button onClick={onClick} className={className}>
			{children}
		</button>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeSections = (count = 2) =>
	Array.from({ length: count }, (_, i) => ({
		id: i + 1,
		header: <span data-testid={`header-${i + 1}`}>Header {i + 1}</span>,
		content: <span data-testid={`content-${i + 1}`}>Content {i + 1}</span>,
	}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Accordion', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders a button for each section', () => {
			render(<Accordion sections={makeSections(3)} status='pending' />);
			expect(screen.getAllByRole('button')).toHaveLength(3);
		});

		it('renders each section header', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			expect(screen.getByTestId('header-1')).toBeInTheDocument();
			expect(screen.getByTestId('header-2')).toBeInTheDocument();
		});

		it('does not render section content on initial render (all closed)', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
			expect(screen.queryByTestId('content-2')).not.toBeInTheDocument();
		});

		it('renders nothing when sections array is empty', () => {
			render(<Accordion sections={[]} status='pending' />);
			expect(screen.queryByRole('button')).not.toBeInTheDocument();
		});

		it('renders a single section', () => {
			render(<Accordion sections={makeSections(1)} status='pending' />);
			expect(screen.getAllByRole('button')).toHaveLength(1);
			expect(screen.getByTestId('header-1')).toBeInTheDocument();
		});
	});

	// ─── Open / close toggle ──────────────────────────────────────────────────
	describe('Open / close toggle', () => {
		it('shows section content after clicking its header button', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			fireEvent.click(screen.getAllByRole('button')[0]);
			expect(screen.getByTestId('content-1')).toBeInTheDocument();
		});

		it('hides section content after clicking an already-open section', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			const [btn1] = screen.getAllByRole('button');
			fireEvent.click(btn1);
			fireEvent.click(btn1);
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
		});

		it('closes the previously open section when a new one is opened', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			const [btn1, btn2] = screen.getAllByRole('button');
			fireEvent.click(btn1);
			fireEvent.click(btn2);
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
			expect(screen.getByTestId('content-2')).toBeInTheDocument();
		});

		it('only one section can be open at a time across three sections', () => {
			render(<Accordion sections={makeSections(3)} status='pending' />);
			const [btn1, btn2, btn3] = screen.getAllByRole('button');
			fireEvent.click(btn1);
			fireEvent.click(btn2);
			fireEvent.click(btn3);
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
			expect(screen.queryByTestId('content-2')).not.toBeInTheDocument();
			expect(screen.getByTestId('content-3')).toBeInTheDocument();
		});

		it('can re-open the first section after it was closed by another', () => {
			render(<Accordion sections={makeSections(2)} status='pending' />);
			const [btn1, btn2] = screen.getAllByRole('button');
			fireEvent.click(btn1);
			fireEvent.click(btn2);
			fireEvent.click(btn1);
			expect(screen.getByTestId('content-1')).toBeInTheDocument();
			expect(screen.queryByTestId('content-2')).not.toBeInTheDocument();
		});
	});

	// ─── Processing status blocks content ─────────────────────────────────────
	describe('Processing status', () => {
		it('does not show content when status is "processing", even after clicking', () => {
			render(<Accordion sections={makeSections(2)} status='processing' />);
			fireEvent.click(screen.getAllByRole('button')[0]);
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
		});

		it('clicking multiple sections while processing never shows content', () => {
			render(<Accordion sections={makeSections(3)} status='processing' />);
			screen.getAllByRole('button').forEach((btn) => fireEvent.click(btn));
			expect(screen.queryByTestId('content-1')).not.toBeInTheDocument();
			expect(screen.queryByTestId('content-2')).not.toBeInTheDocument();
			expect(screen.queryByTestId('content-3')).not.toBeInTheDocument();
		});

		it('shows content when status is "pending"', () => {
			render(<Accordion sections={makeSections(1)} status='pending' />);
			fireEvent.click(screen.getByRole('button'));
			expect(screen.getByTestId('content-1')).toBeInTheDocument();
		});

		it('shows content when status is "completed"', () => {
			render(<Accordion sections={makeSections(1)} status='completed' />);
			fireEvent.click(screen.getByRole('button'));
			expect(screen.getByTestId('content-1')).toBeInTheDocument();
		});

		it('shows content when status is "failed"', () => {
			render(<Accordion sections={makeSections(1)} status='failed' />);
			fireEvent.click(screen.getByRole('button'));
			expect(screen.getByTestId('content-1')).toBeInTheDocument();
		});
	});
});
