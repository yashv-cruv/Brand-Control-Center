import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { TaskLogs } from '@common/partial/DataLogs/type';
import SocialImportTable from '../SocialImportTable';

// ─── Store mock ───────────────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	__esModule: true,
	useOptionsStore: () => ({
		brand: { brand_id: 'brand-123' },
	}),
}));

// ─── API mock ─────────────────────────────────────────────────────────────────
const mockUpdateDataLogNoteAPI = vi.fn();
vi.mock('@lib/api/engageEngine', () => ({
	__esModule: true,
	updateDataLogNoteAPI: (...args: any[]) => mockUpdateDataLogNoteAPI(...args),
}));

// ─── showNotification mock ────────────────────────────────────────────────────
const mockShowNotification = vi.fn();
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: (...args: any[]) => mockShowNotification(...args),
}));

// ─── permissionUtils mock ─────────────────────────────────────────────────────
const mockHasPermission = vi.fn(() => true);
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: (...args: any[]) => mockHasPermission(...args),
}));

// ─── getImportStatus mock ─────────────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/getImportStatus', () => ({
	__esModule: true,
	default: (status: string) => <span data-testid='import-status'>{status}</span>,
}));

// ─── DropdownBrandComponent mock ──────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/DropdownBrandComponent', () => ({
	__esModule: true,
	default: ({ taskLogData }: any) => (
		<span data-testid='brand-dropdown'>{taskLogData.metrics.total_brands}</span>
	),
}));

// ─── DropdownSocialComponent mock ─────────────────────────────────────────────
vi.mock('@common/partial/DataLogs/DropdownSocialComponent', () => ({
	__esModule: true,
	default: ({ taskLogData }: any) => (
		<span data-testid='social-dropdown'>{taskLogData.metrics.total_submitted}</span>
	),
}));

// ─── Tooltips mock ────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
		<span title={title}>{children}</span>
	),
}));

// ─── Icon mock (exposes onClick) ──────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		onClick,
		className,
	}: {
		icon?: string;
		onClick?: () => void;
		className?: string;
	}) => (
		<span data-testid={`icon-${icon}`} className={className} onClick={onClick} role='button' />
	),
}));

// ─── InputGroup mock ──────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

// ─── Input mock ───────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder }: any) => (
		<input
			data-testid='note-input'
			value={value}
			onChange={onChange}
			placeholder={placeholder}
		/>
	),
}));

// ─── Spinner mock ─────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

// ─── Button mock ──────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		icon,
		onClick,
		isDisable,
	}: {
		icon?: string;
		onClick?: () => void;
		isDisable?: boolean;
	}) => (
		<button data-testid={`btn-${icon}`} onClick={onClick} disabled={isDisable}>
			{icon}
		</button>
	),
}));

// ─── Sample data helpers ──────────────────────────────────────────────────────
const makeTaskLog = (overrides: Partial<TaskLogs> = {}): TaskLogs => ({
	task_id: 'task-1',
	status: 'completed',
	created_at: '2024-01-15T10:30:00.000Z',
	socials: [],
	note: 'Test note',
	brands: [],
	metrics: {
		total_brands: 2,
		total_submitted: 3,
		total_imported: 5,
		total_approved: 4,
	},
	imported_by: 'John Doe',
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SocialImportTable', () => {
	const mockSetTaskLogsData = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
		mockUpdateDataLogNoteAPI.mockResolvedValue({});
	});

	// ─── Column headers ────────────────────────────────────────────────────────
	describe('Column headers', () => {
		it('renders Date header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Date')).toBeInTheDocument();
		});

		it('renders Imported by header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Imported by')).toBeInTheDocument();
		});

		it('renders Import status header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Import status')).toBeInTheDocument();
		});

		it('renders Total brands header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Total brands')).toBeInTheDocument();
		});

		it('renders Total submitted header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Total submitted')).toBeInTheDocument();
		});

		it('renders Total imported header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Total imported')).toBeInTheDocument();
		});

		it('renders Total approved header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Total approved')).toBeInTheDocument();
		});

		it('renders Note header', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Note')).toBeInTheDocument();
		});
	});

	// ─── Empty state ───────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('shows "No videos imported" when taskLogs is empty', () => {
			render(<SocialImportTable taskLogs={[]} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('No videos imported')).toBeInTheDocument();
		});
	});

	// ─── Row data rendering ────────────────────────────────────────────────────
	describe('Row data rendering', () => {
		it('renders the imported_by field', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('shows "-" when imported_by is null', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog({ imported_by: null as any })]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders import status via getImportStatus', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('import-status')).toHaveTextContent('completed');
		});

		it('renders the created_at date formatted', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument();
		});

		it('renders the note text when note is present', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog({ note: 'Test note' })]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByText('Test note')).toBeInTheDocument();
		});

		it('shows "Add note" placeholder when note is empty', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog({ note: '' })]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByText('Add note')).toBeInTheDocument();
		});

		it('shows total_imported when non-zero', () => {
			render(
				<SocialImportTable
					taskLogs={[
						makeTaskLog({
							metrics: {
								total_brands: 0,
								total_submitted: 0,
								total_imported: 7,
								total_approved: 0,
							},
						}),
					]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByText('7')).toBeInTheDocument();
		});

		it('shows "-" for total_imported when 0', () => {
			render(
				<SocialImportTable
					taskLogs={[
						makeTaskLog({
							metrics: {
								total_brands: 0,
								total_submitted: 0,
								total_imported: 0,
								total_approved: 0,
							},
						}),
					]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders DropdownBrandComponent when total_brands > 0', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('brand-dropdown')).toBeInTheDocument();
		});

		it('renders DropdownSocialComponent when total_submitted > 0', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('social-dropdown')).toBeInTheDocument();
		});

		it('shows "-" for total_brands when 0', () => {
			render(
				<SocialImportTable
					taskLogs={[
						makeTaskLog({
							metrics: {
								total_brands: 0,
								total_submitted: 0,
								total_imported: 0,
								total_approved: 0,
							},
						}),
					]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.queryByTestId('brand-dropdown')).not.toBeInTheDocument();
		});
	});

	// ─── Note editing ──────────────────────────────────────────────────────────
	describe('Note editing', () => {
		it('shows pen icon when not in edit mode', () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('icon-CustomPen')).toBeInTheDocument();
		});

		it('shows note input when pen icon is clicked', async () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});
			expect(screen.getByTestId('note-input')).toBeInTheDocument();
		});

		it('hides pen icon and shows input after entering edit mode', async () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});
			expect(screen.queryByTestId('icon-CustomPen')).not.toBeInTheDocument();
			expect(screen.getByTestId('note-input')).toBeInTheDocument();
		});

		it('cancels editing and restores view mode when Close button is clicked', async () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});
			expect(screen.getByTestId('note-input')).toBeInTheDocument();

			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-Close'));
			});
			expect(screen.queryByTestId('note-input')).not.toBeInTheDocument();
			expect(screen.getByTestId('icon-CustomPen')).toBeInTheDocument();
		});

		it('calls updateDataLogNoteAPI when save button is clicked', async () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog({ task_id: 'task-1', note: 'old note' })]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-Check'));
			});

			await waitFor(() => {
				expect(mockUpdateDataLogNoteAPI).toHaveBeenCalledWith(
					expect.objectContaining({ task_id: 'task-1' }),
				);
			});
		});

		it('calls setTaskLogsData after successful note save', async () => {
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog({ task_id: 'task-1' })]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-Check'));
			});

			await waitFor(() => {
				expect(mockSetTaskLogsData).toHaveBeenCalled();
			});
		});

		it('shows notification on save error code 1003', async () => {
			mockUpdateDataLogNoteAPI.mockRejectedValue({
				response: { data: { code: '1003' } },
			});

			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByTestId('icon-CustomPen'));
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('btn-Check'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'Failed to save note',
				);
			});
		});
	});

	// ─── Permission control ────────────────────────────────────────────────────
	describe('Permission control', () => {
		it('applies is-disable-item class to pen icon when permission is denied', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('icon-CustomPen')).toHaveClass('is-disable-item');
		});

		it('applies text-gray-600 class to pen icon when permission is granted', () => {
			mockHasPermission.mockReturnValue(true);
			render(
				<SocialImportTable
					taskLogs={[makeTaskLog()]}
					setTaskLogsData={mockSetTaskLogsData}
				/>,
			);
			expect(screen.getByTestId('icon-CustomPen')).toHaveClass('text-gray-600');
		});
	});

	// ─── Multiple rows ─────────────────────────────────────────────────────────
	describe('Multiple rows', () => {
		it('renders all rows when multiple taskLogs are provided', () => {
			const logs = [
				makeTaskLog({ task_id: 'task-1', imported_by: 'Alice' }),
				makeTaskLog({ task_id: 'task-2', imported_by: 'Bob' }),
			];
			render(<SocialImportTable taskLogs={logs} setTaskLogsData={mockSetTaskLogsData} />);
			expect(screen.getByText('Alice')).toBeInTheDocument();
			expect(screen.getByText('Bob')).toBeInTheDocument();
		});
	});
});
