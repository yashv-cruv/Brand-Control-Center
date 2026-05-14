import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import ReorderGuidelineCard from '../ReorderGuidelineCard';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({
		children,
		className,
	}: {
		children: React.ReactNode;
		className?: string;
		shadow?: string;
		borderSize?: number;
	}) => <div data-testid='card'>{children}</div>,
	CardLabel: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='card-label'>{children}</div>
	),
	CardTitle: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='card-title'>{children}</div>
	),
	CardSubTitle: ({ children, className }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='card-subtitle'>{children}</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		className,
		color,
		onClick,
	}: {
		icon: string;
		className?: string;
		color?: string;
		size?: string;
		onClick?: () => void;
	}) => (
		<span
			data-testid={`icon-${icon}`}
			data-color={color}
			onClick={onClick}
			role={onClick ? 'button' : undefined}>
			{icon}
		</span>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockGuideline = {
	id: 42,
	title: 'Be Respectful',
	description: 'Treat everyone with respect and kindness.',
};

const mockDndProps = {
	innerRef: vi.fn(),
	draggableProps: { style: {} },
	dragHandleProps: {},
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ReorderGuidelineCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders guideline title', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(screen.getByText('Be Respectful')).toBeInTheDocument();
		});

		it('renders guideline description', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(
				screen.getByText('Treat everyone with respect and kindness.'),
			).toBeInTheDocument();
		});

		it('always renders DragIndicator icon', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(screen.getByTestId('icon-DragIndicator')).toBeInTheDocument();
		});

		it('renders delete icon (DoDisturbOn)', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(screen.getByTestId('icon-DoDisturbOn')).toBeInTheDocument();
		});

		it('renders delete icon with danger color', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(screen.getByTestId('icon-DoDisturbOn')).toHaveAttribute('data-color', 'danger');
		});

		it('renders position index', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={3}
					dndProps={mockDndProps}
				/>,
			);
			expect(screen.getByText(/Position: 3/)).toBeInTheDocument();
		});
	});

	// ─── Delete action ────────────────────────────────────────────────────────
	describe('Delete action', () => {
		it('calls onDelete with guideline.id when delete icon is clicked', () => {
			const mockOnDelete = vi.fn();
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
					onDelete={mockOnDelete}
				/>,
			);
			fireEvent.click(screen.getByTestId('icon-DoDisturbOn'));
			expect(mockOnDelete).toHaveBeenCalledWith(42);
		});

		it('does not throw when onDelete is not provided and delete is clicked', () => {
			render(
				<ReorderGuidelineCard
					guideline={mockGuideline}
					index={0}
					dndProps={mockDndProps}
				/>,
			);
			expect(() => fireEvent.click(screen.getByTestId('icon-DoDisturbOn'))).not.toThrow();
		});
	});

	// ─── Different guidelines ─────────────────────────────────────────────────
	describe('With different guideline data', () => {
		it('renders a different guideline correctly', () => {
			const anotherGuideline = { id: 7, title: 'No Spam', description: 'Do not post spam.' };
			render(
				<ReorderGuidelineCard
					guideline={anotherGuideline}
					index={1}
					dndProps={mockDndProps}
					onDelete={vi.fn()}
				/>,
			);
			expect(screen.getByText('No Spam')).toBeInTheDocument();
			expect(screen.getByText('Do not post spam.')).toBeInTheDocument();
		});

		it('calls onDelete with correct id for different guideline', () => {
			const mockOnDelete = vi.fn();
			const anotherGuideline = { id: 99, title: 'Test', description: 'Test desc.' };
			render(
				<ReorderGuidelineCard
					guideline={anotherGuideline}
					index={2}
					dndProps={mockDndProps}
					onDelete={mockOnDelete}
				/>,
			);
			fireEvent.click(screen.getByTestId('icon-DoDisturbOn'));
			expect(mockOnDelete).toHaveBeenCalledWith(99);
		});
	});
});
