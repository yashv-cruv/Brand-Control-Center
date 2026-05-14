import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { UploadsLog } from '@common/partial/DataLogs/type';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import UploadsTable from '../UploadsTable';

// ─── useBrandRouter mock ──────────────────────────────────────────────────────
const mockPush = vi.fn();
const mockGeneratePath = vi.fn((path: string) => path);
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		push: mockPush,
		generatePath: mockGeneratePath,
	}),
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

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({
		href,
		children,
		className,
		title,
	}: {
		href: string;
		children?: React.ReactNode;
		className?: string;
		title?: string;
	}) => (
		<a href={href} className={className} title={title} data-testid='uploads-link'>
			{children}
		</a>
	),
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
const makeLog = (overrides: Partial<UploadsLog> = {}): UploadsLog => ({
	task_id: 'task-1',
	name: 'Test Upload',
	source: 'local',
	status: 'completed',
	created_at: '2024-01-15T10:30:00.000Z',
	is_approved: false,
	note: '',
	imported_by: 'Jane Doe',
	total_imported: 5,
	total_approved: 3,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UploadsTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Column headers ────────────────────────────────────────────────────────
	describe('Column headers', () => {
		it('renders Name header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Name')).toBeInTheDocument();
		});

		it('renders Imported by header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Imported by')).toBeInTheDocument();
		});

		it('renders Source header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Source')).toBeInTheDocument();
		});

		it('renders Date header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Date')).toBeInTheDocument();
		});

		it('renders Import status header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Import status')).toBeInTheDocument();
		});

		it('renders Total imported header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Total imported')).toBeInTheDocument();
		});

		it('renders Total approved header', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('Total approved')).toBeInTheDocument();
		});
	});

	// ─── Empty state ───────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows "No videos imported" when taskLogs is empty', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.getByText('No videos imported')).toBeInTheDocument();
		});

		it('does not render any row data when taskLogs is empty', () => {
			render(<UploadsTable taskLogs={[]} />);
			expect(screen.queryByTestId('import-status')).not.toBeInTheDocument();
		});
	});

	// ─── Row data rendering ────────────────────────────────────────────────────
	describe('Row data rendering', () => {
		it('renders the upload name', () => {
			render(<UploadsTable taskLogs={[makeLog()]} />);
			expect(screen.getByText('Test Upload')).toBeInTheDocument();
		});

		it('renders the imported_by field', () => {
			render(<UploadsTable taskLogs={[makeLog()]} />);
			expect(screen.getByText('Jane Doe')).toBeInTheDocument();
		});

		it('shows "-" when imported_by is null', () => {
			render(<UploadsTable taskLogs={[makeLog({ imported_by: null as any })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders the source via getSource', () => {
			render(<UploadsTable taskLogs={[makeLog()]} />);
			expect(screen.getByTestId('source-label')).toHaveTextContent('local');
		});

		it('renders the import status via getImportStatus', () => {
			render(<UploadsTable taskLogs={[makeLog()]} />);
			expect(screen.getByTestId('import-status')).toHaveTextContent('completed');
		});

		it('renders the created_at date formatted', () => {
			render(<UploadsTable taskLogs={[makeLog()]} />);
			expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument();
		});

		it('renders total_imported when non-zero', () => {
			render(<UploadsTable taskLogs={[makeLog({ total_imported: 5 })]} />);
			expect(screen.getByText('5')).toBeInTheDocument();
		});

		it('shows "-" for total_imported when 0', () => {
			render(<UploadsTable taskLogs={[makeLog({ total_imported: 0, total_approved: 0 })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThanOrEqual(2);
		});

		it('renders total_approved when non-zero', () => {
			render(<UploadsTable taskLogs={[makeLog({ total_approved: 3 })]} />);
			expect(screen.getByText('3')).toBeInTheDocument();
		});

		it('shows "-" for total_approved when 0', () => {
			render(<UploadsTable taskLogs={[makeLog({ total_approved: 0 })]} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});
	});

	// ─── Failed status renders a Link ──────────────────────────────────────────
	describe('Failed status', () => {
		it('renders a Link for failed status items', () => {
			render(<UploadsTable taskLogs={[makeLog({ status: 'failed' })]} />);
			expect(screen.getByTestId('uploads-link')).toBeInTheDocument();
		});

		it('Link href for failed status contains status=processing', () => {
			render(<UploadsTable taskLogs={[makeLog({ status: 'failed' })]} />);
			expect(screen.getByTestId('uploads-link')).toHaveAttribute(
				'href',
				expect.stringContaining('status=processing'),
			);
		});

		it('Link href includes task_id for failed items', () => {
			render(
				<UploadsTable taskLogs={[makeLog({ status: 'failed', task_id: 'task-xyz' })]} />,
			);
			expect(screen.getByTestId('uploads-link')).toHaveAttribute(
				'href',
				expect.stringContaining('taskId=task-xyz'),
			);
		});
	});

	// ─── getRedirectStatus navigation logic ───────────────────────────────────
	describe('getRedirectStatus navigation logic', () => {
		it('navigates to approved view when total_imported > 0 and total_approved > 0', () => {
			render(
				<UploadsTable
					taskLogs={[
						makeLog({ status: 'completed', total_imported: 5, total_approved: 3 }),
					]}
				/>,
			);
			fireEvent.click(screen.getByText('Test Upload'));
			expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('status=approved'));
		});

		it('navigates to pending view when total_imported > 0 and total_approved = 0', () => {
			render(
				<UploadsTable
					taskLogs={[
						makeLog({ status: 'completed', total_imported: 5, total_approved: 0 }),
					]}
				/>,
			);
			fireEvent.click(screen.getByText('Test Upload'));
			expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('status=pending'));
		});

		it('does not navigate when both total_imported and total_approved are 0', () => {
			render(
				<UploadsTable
					taskLogs={[
						makeLog({ status: 'completed', total_imported: 0, total_approved: 0 }),
					]}
				/>,
			);
			fireEvent.click(screen.getByText('Test Upload'));
			expect(mockPush).not.toHaveBeenCalled();
		});

		it('failed status triggers Link navigation not push', () => {
			render(
				<UploadsTable
					taskLogs={[makeLog({ status: 'failed', total_imported: 0, total_approved: 0 })]}
				/>,
			);
			expect(screen.getByTestId('uploads-link')).toBeInTheDocument();
			expect(mockPush).not.toHaveBeenCalled();
		});

		it('includes task_id in push navigation', () => {
			render(
				<UploadsTable
					taskLogs={[
						makeLog({
							status: 'completed',
							task_id: 'task-nav',
							total_imported: 3,
							total_approved: 1,
						}),
					]}
				/>,
			);
			fireEvent.click(screen.getByText('Test Upload'));
			expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('taskId=task-nav'));
		});
	});

	// ─── Multiple rows ─────────────────────────────────────────────────────────
	describe('Multiple rows', () => {
		it('renders all rows when multiple taskLogs are provided', () => {
			const logs = [
				makeLog({ task_id: 'task-1', name: 'Upload 1' }),
				makeLog({ task_id: 'task-2', name: 'Upload 2' }),
				makeLog({ task_id: 'task-3', name: 'Upload 3' }),
			];
			render(<UploadsTable taskLogs={logs} />);
			expect(screen.getByText('Upload 1')).toBeInTheDocument();
			expect(screen.getByText('Upload 2')).toBeInTheDocument();
			expect(screen.getByText('Upload 3')).toBeInTheDocument();
		});
	});
});
