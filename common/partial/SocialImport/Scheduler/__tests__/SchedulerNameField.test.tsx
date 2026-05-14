import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import SchedulerNameField from '../SchedulerNameField';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({
		children,
		label,
		id,
		currentCharLength,
		charLength,
		isRequired,
	}: {
		children?: React.ReactNode;
		label?: string;
		id?: string;
		currentCharLength?: number;
		charLength?: number;
		isRequired?: boolean;
	}) => (
		<div data-testid='form-group'>
			<label htmlFor={id}>
				{label}
				{isRequired && ' *'}
			</label>
			<span data-testid='char-count'>
				{currentCharLength}/{charLength}
			</span>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: (props: React.InputHTMLAttributes<HTMLInputElement>) => (
		<input data-testid='name-input' {...props} />
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ className }: { className?: string }) => (
		<div data-testid='spinner' className={className} />
	),
}));

vi.mock('@hooks/useDebounce', () => ({
	__esModule: true,
	default: (fn: (...args: any[]) => any) => fn,
}));

vi.mock('@lib/api/scheduler', () => ({
	__esModule: true,
	getSchedulerTitleCheckedAPI: vi.fn(() => Promise.resolve({ data: { exists: false } })),
}));

// ─── Wrapper ──────────────────────────────────────────────────────────────────
interface WrapperProps {
	index?: number;
	isEditMode?: boolean;
	initialName?: string;
	method?: string;
	schedulerName?: string;
}

const Wrapper: React.FC<WrapperProps> = ({
	index = 0,
	isEditMode,
	initialName,
	method,
	schedulerName = '',
}) => {
	const formik = useFormik({
		initialValues: {
			schedulers: [
				{
					id: '',
					name: schedulerName,
					rssUrl: '',
					status: true,
					handles: [],
					importFrequency: 'daily',
					importDay: null,
					importTime: '10:00',
					importTimeZone: 'UTC',
					postingType: 'draft',
					postFrequency: 'postDaily',
				},
			],
		},
		onSubmit: vi.fn(),
		// Prevent Formik's automatic validation from clearing manually-set errors
		validateOnChange: false,
		validateOnBlur: false,
	});

	return (
		<FormikProvider value={formik}>
			<SchedulerNameField
				index={index}
				isEditMode={isEditMode}
				initialName={initialName}
				method={method}
			/>
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerNameField', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering', () => {
		it('renders the name input field', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('name-input')).toBeInTheDocument();
		});

		it('renders "Scheduler Name" label', () => {
			render(<Wrapper />);
			expect(screen.getByText(/Scheduler Name/)).toBeInTheDocument();
		});

		it('marks the label as required', () => {
			render(<Wrapper />);
			expect(screen.getByText(/Scheduler Name \*/)).toBeInTheDocument();
		});

		it('renders the character count display', () => {
			render(<Wrapper schedulerName='MyName' />);
			expect(screen.getByTestId('char-count')).toHaveTextContent('6/24');
		});

		it('renders spinner with d-none class when not loading', () => {
			render(<Wrapper />);
			const spinner = screen.getByTestId('spinner');
			expect(spinner.className).toContain('d-none');
		});

		it('renders with empty initial value when no schedulerName is provided', () => {
			render(<Wrapper />);
			const input = screen.getByTestId('name-input') as HTMLInputElement;
			expect(input.value).toBe('');
		});

		it('renders with a pre-filled value when schedulerName is provided', () => {
			render(<Wrapper schedulerName='Existing Scheduler' />);
			const input = screen.getByTestId('name-input') as HTMLInputElement;
			expect(input.value).toBe('Existing Scheduler');
		});
	});

	describe('Input type and name', () => {
		it('renders as a text input', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('name-input')).toHaveAttribute('type', 'text');
		});

		it('uses the correct Formik field name including the index', () => {
			render(<Wrapper index={0} />);
			expect(screen.getByTestId('name-input')).toHaveAttribute('name', 'schedulers.0.name');
		});
	});

	describe('Validation', () => {
		it('shows an error when the name is shorter than 3 characters', async () => {
			render(<Wrapper />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'ab' } });
			await waitFor(() => {
				expect(
					screen.getByText('Scheduler name must be at least 3 characters'),
				).toBeInTheDocument();
			});
		});

		it('does not show a min-length error when name is 3 or more characters', async () => {
			render(<Wrapper />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'abc' } });
			await waitFor(() => {
				expect(
					screen.queryByText('Scheduler name must be at least 3 characters'),
				).not.toBeInTheDocument();
			});
		});

		it('shows "already exists" error when API returns exists: true', async () => {
			const { getSchedulerTitleCheckedAPI } = await import('@lib/api/scheduler');
			(getSchedulerTitleCheckedAPI as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
				data: { exists: true },
			});

			render(<Wrapper />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'Existing Name' } });

			await waitFor(() => {
				expect(screen.getByText('Scheduler name already exists')).toBeInTheDocument();
			});
		});

		it('does not show error when API returns exists: false', async () => {
			render(<Wrapper />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'Unique Name' } });

			await waitFor(() => {
				expect(screen.queryByText('Scheduler name already exists')).not.toBeInTheDocument();
			});
		});
	});

	describe('Edit mode', () => {
		it('does not re-validate when name has not changed in edit mode', async () => {
			const { getSchedulerTitleCheckedAPI } = await import('@lib/api/scheduler');

			render(<Wrapper isEditMode schedulerName='Same Name' initialName='Same Name' />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'Same Name' } });

			// API should not be called because name hasn't changed from initialName
			await waitFor(() => {
				expect(getSchedulerTitleCheckedAPI).not.toHaveBeenCalled();
			});
		});

		it('re-validates when name is different from initialName in edit mode', async () => {
			const { getSchedulerTitleCheckedAPI } = await import('@lib/api/scheduler');

			render(<Wrapper isEditMode schedulerName='' initialName='Old Name' />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'New Name' } });

			await waitFor(() => {
				expect(getSchedulerTitleCheckedAPI).toHaveBeenCalledWith(
					expect.objectContaining({ title: 'New Name' }),
				);
			});
		});
	});

	describe('API source', () => {
		it('sends social_import as source when method is social_import', async () => {
			const { getSchedulerTitleCheckedAPI } = await import('@lib/api/scheduler');

			render(<Wrapper method='social_import' />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'Social Scheduler' } });

			await waitFor(() => {
				expect(getSchedulerTitleCheckedAPI).toHaveBeenCalledWith(
					expect.objectContaining({ source: 'social_import' }),
				);
			});
		});

		it('sends uploads_rss as source when method is not social_import', async () => {
			const { getSchedulerTitleCheckedAPI } = await import('@lib/api/scheduler');

			render(<Wrapper method='direct_import' />);
			const input = screen.getByTestId('name-input');
			fireEvent.change(input, { target: { value: 'Direct Scheduler' } });

			await waitFor(() => {
				expect(getSchedulerTitleCheckedAPI).toHaveBeenCalledWith(
					expect.objectContaining({ source: 'uploads_rss' }),
				);
			});
		});
	});
});
