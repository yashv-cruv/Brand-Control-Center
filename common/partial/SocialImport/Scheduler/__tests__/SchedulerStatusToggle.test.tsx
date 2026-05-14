import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { hasPermission } from '@common/function/permissionUtils';
import SchedulerStatusToggle from '../SchedulerStatusToggle';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		id,
		checked,
		onChange,
		disabled,
		type,
	}: {
		id?: string;
		checked?: boolean;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
		type?: string;
	}) => (
		<input
			id={id}
			data-testid='status-toggle'
			type={type === 'switch' ? 'checkbox' : (type ?? 'checkbox')}
			checked={checked ?? false}
			onChange={onChange ?? (() => {})}
			disabled={disabled}
		/>
	),
	ChecksGroup: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerStatusToggle', () => {
	const setFieldValue = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
	});

	describe('Rendering', () => {
		it('renders the toggle switch', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='My Scheduler'
					checked={true}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).toBeInTheDocument();
		});

		it('renders the scheduler name as a label', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='My Scheduler'
					checked={true}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByText('My Scheduler')).toBeInTheDocument();
		});

		it('renders the toggle as checked when checked prop is true', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler A'
					checked={true}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).toBeChecked();
		});

		it('renders the toggle as unchecked when checked prop is false', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler A'
					checked={false}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).not.toBeChecked();
		});

		it('uses the correct field id including the index', () => {
			render(
				<SchedulerStatusToggle
					index={2}
					name='Scheduler C'
					checked={false}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle').id).toBe('scheduler-2-status');
		});
	});

	describe('Interaction', () => {
		it('calls setFieldValue with the indexed field path and true when toggled on', () => {
			const mockSetFieldValue = vi.fn();
			render(
				<SchedulerStatusToggle
					index={1}
					name='Scheduler B'
					checked={false}
					setFieldValue={mockSetFieldValue}
				/>,
			);
			fireEvent.click(screen.getByTestId('status-toggle'));
			expect(mockSetFieldValue).toHaveBeenCalledWith('schedulers.1.status', true);
		});

		it('calls setFieldValue with false when toggled off', () => {
			const mockSetFieldValue = vi.fn();
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler B'
					checked={true}
					setFieldValue={mockSetFieldValue}
				/>,
			);
			fireEvent.click(screen.getByTestId('status-toggle'));
			expect(mockSetFieldValue).toHaveBeenCalledWith('schedulers.0.status', false);
		});
	});

	describe('Disabled state', () => {
		it('disables the toggle when hasPermission returns false', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler C'
					checked={true}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).toBeDisabled();
		});

		it('disables the toggle when disabled prop is explicitly true', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler D'
					checked={true}
					setFieldValue={setFieldValue}
					disabled={true}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).toBeDisabled();
		});

		it('keeps toggle enabled when permission is granted and disabled prop is not set', () => {
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler E'
					checked={true}
					setFieldValue={setFieldValue}
				/>,
			);
			expect(screen.getByTestId('status-toggle')).not.toBeDisabled();
		});

		it('prefers disabled prop over permission check when disabled is explicitly false', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<SchedulerStatusToggle
					index={0}
					name='Scheduler F'
					checked={true}
					setFieldValue={setFieldValue}
					disabled={false}
				/>,
			);
			// disabled prop is explicitly false, so it overrides the permission check
			expect(screen.getByTestId('status-toggle')).not.toBeDisabled();
		});
	});
});
