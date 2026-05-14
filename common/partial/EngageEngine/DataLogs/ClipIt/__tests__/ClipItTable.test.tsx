import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ClipItLog } from '@common/partial/DataLogs/type';
import ClipItTable from '../ClipItTable';

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({
		href,
		children,
		className,
	}: {
		href: string;
		children?: React.ReactNode;
		className?: string;
	}) => (
		<a href={href} className={className} data-testid='clipit-link'>
			{children}
		</a>
	),
}));

// ─── Router helper mock ───────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: (path: string) => path,
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		curate: {
			subMenu: {
				activity: { path: '/curate/activity' },
			},
		},
	},
}));

// ─── getImportStatus mock ─────────────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/getImportStatus', () => ({
	__esModule: true,
	default: (status: string) => <span data-testid='import-status'>{status}</span>,
}));

// ─── getSource mock ───────────────────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/getSource', () => ({
	__esModule: true,
	default: (source: string) => <span data-testid='source-label'>{source}</span>,
}));

// ─── Tooltips mock ────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
		<span title={title}>{children}</span>
	),
}));

// ─── Sample data helpers ──────────────────────────────────────────────────────
const makeLog = (overrides: Partial<ClipItLog> = {}): ClipItLog => ({
	task_id: 'task-1',
	name: 'Test Video',
	source: 'local',
	status: 'completed',
	created_at: '2024-01-15T10:30:00.000Z',
	total_count: 5,
	approved_count: 3,
	note: '',
	imported_by: 'John Doe',
	generated_at: '2024-01-15T11:00:00.000Z',
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ClipItTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Column headers ────────────────────────────────────────────────────────
	describe('Column headers', () => {
		it('renders Source video header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Source video')).toBeInTheDocument();
		});

		it('renders Imported by header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Imported by')).toBeInTheDocument();
		});

		it('renders Source header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Source')).toBeInTheDocument();
		});

		it('renders Imported at header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Imported at')).toBeInTheDocument();
		});

		it('renders Import status header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Import status')).toBeInTheDocument();
		});

		it('renders Generated at header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Generated at')).toBeInTheDocument();
		});

		it('renders Total created header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Total created')).toBeInTheDocument();
		});

		it('renders Total posted header', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('Total posted')).toBeInTheDocument();
		});
	});

	// ─── Empty state ───────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows "No videos imported" when taskLogs is empty', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.getByText('No videos imported')).toBeInTheDocument();
		});

		it('does not render any table rows when taskLogs is empty', () => {
			render(<ClipItTable taskLogs={[]} />);
			expect(screen.queryByTestId('clipit-link')).not.toBeInTheDocument();
		});
	});

	// ─── Row data rendering ────────────────────────────────────────────────────
	describe('Row data rendering', () => {
		it('renders the video name as a link', () => {
			render(<ClipItTable taskLogs={[makeLog()]} />);
			expect(screen.getByTestId('clipit-link')).toHaveTextContent('Test Video');
		});

		it('renders the imported_by field', () => {
			render(<ClipItTable taskLogs={[makeLog()]} />);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('shows "-" when imported_by is null', () => {
			render(<ClipItTable taskLogs={[makeLog({ imported_by: null as any })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders the source via getSource', () => {
			render(<ClipItTable taskLogs={[makeLog()]} />);
			expect(screen.getByTestId('source-label')).toHaveTextContent('local');
		});

		it('renders the import status via getImportStatus', () => {
			render(<ClipItTable taskLogs={[makeLog()]} />);
			expect(screen.getByTestId('import-status')).toHaveTextContent('completed');
		});

		it('renders the created_at date formatted', () => {
			render(<ClipItTable taskLogs={[makeLog()]} />);
			expect(screen.getAllByText(/Jan 15, 2024/).length).toBeGreaterThanOrEqual(1);
		});

		it('renders total_count when non-zero', () => {
			render(<ClipItTable taskLogs={[makeLog({ total_count: 5 })]} />);
			expect(screen.getByText('5')).toBeInTheDocument();
		});

		it('shows "-" for total_count when 0', () => {
			render(<ClipItTable taskLogs={[makeLog({ total_count: 0, approved_count: 0 })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThanOrEqual(2);
		});

		it('renders approved_count when non-zero', () => {
			render(<ClipItTable taskLogs={[makeLog({ approved_count: 3 })]} />);
			expect(screen.getByText('3')).toBeInTheDocument();
		});

		it('shows "-" for approved_count when 0', () => {
			render(<ClipItTable taskLogs={[makeLog({ approved_count: 0 })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('shows "-" for generated_at when null', () => {
			render(<ClipItTable taskLogs={[makeLog({ generated_at: null as any })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});
	});

	// ─── Link href construction ────────────────────────────────────────────────
	describe('Link href construction', () => {
		it('links to approved view when status is completed and approved_count > 0', () => {
			render(
				<ClipItTable taskLogs={[makeLog({ status: 'completed', approved_count: 2 })]} />,
			);
			expect(screen.getByTestId('clipit-link')).toHaveAttribute(
				'href',
				expect.stringContaining('status=approved'),
			);
		});

		it('links to pending view when status is completed and approved_count = 0', () => {
			render(
				<ClipItTable taskLogs={[makeLog({ status: 'completed', approved_count: 0 })]} />,
			);
			expect(screen.getByTestId('clipit-link')).toHaveAttribute(
				'href',
				expect.stringContaining('status=pending'),
			);
		});

		it('links to processing view when status is failed', () => {
			render(<ClipItTable taskLogs={[makeLog({ status: 'failed' })]} />);
			expect(screen.getByTestId('clipit-link')).toHaveAttribute(
				'href',
				expect.stringContaining('status=processing'),
			);
		});

		it('includes task_id in the link href', () => {
			render(<ClipItTable taskLogs={[makeLog({ task_id: 'task-abc' })]} />);
			expect(screen.getByTestId('clipit-link')).toHaveAttribute(
				'href',
				expect.stringContaining('taskId=task-abc'),
			);
		});

		it('includes video name in the link href', () => {
			render(<ClipItTable taskLogs={[makeLog({ name: 'My Video' })]} />);
			expect(screen.getByTestId('clipit-link')).toHaveAttribute(
				'href',
				expect.stringContaining('name=My Video'),
			);
		});
	});

	// ─── Multiple rows ─────────────────────────────────────────────────────────
	describe('Multiple rows', () => {
		it('renders all rows when multiple taskLogs are provided', () => {
			const logs = [
				makeLog({ task_id: 'task-1', name: 'Video 1' }),
				makeLog({ task_id: 'task-2', name: 'Video 2' }),
				makeLog({ task_id: 'task-3', name: 'Video 3' }),
			];
			render(<ClipItTable taskLogs={logs} />);
			expect(screen.getByText('Video 1')).toBeInTheDocument();
			expect(screen.getByText('Video 2')).toBeInTheDocument();
			expect(screen.getByText('Video 3')).toBeInTheDocument();
		});

		it('renders one link per row', () => {
			const logs = [
				makeLog({ task_id: 'task-1', name: 'Video 1' }),
				makeLog({ task_id: 'task-2', name: 'Video 2' }),
			];
			render(<ClipItTable taskLogs={logs} />);
			expect(screen.getAllByTestId('clipit-link')).toHaveLength(2);
		});
	});
});
