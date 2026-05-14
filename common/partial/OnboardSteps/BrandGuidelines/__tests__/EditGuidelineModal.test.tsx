import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { brandGuidelinesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import EditGuideline from '../EditGuidelineModal';

vi.mock('@lib/api/onbordingstep', () => ({
	brandGuidelinesAPI: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

const mockTrack = vi.fn();
vi.mock('@providers/useRudderAnalytics', () => ({
	useRudderEvents: () => ({ track: mockTrack }),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label, id }: any) => (
		<div>
			{label && <label htmlFor={id}>{label}</label>}
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ value, onChange, onBlur, invalidFeedback }: any) => (
		<>
			<input
				data-testid='input-title'
				name='title'
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
			/>
			{invalidFeedback && <span data-testid='error-title'>{invalidFeedback}</span>}
		</>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	default: ({ value, onChange, onBlur, invalidFeedback }: any) => (
		<>
			<textarea
				data-testid='input-description'
				name='description'
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
			/>
			{invalidFeedback && <span data-testid='error-description'>{invalidFeedback}</span>}
		</>
	),
}));

vi.mock('@components/bootstrap/OffCanvas', () => {
	const OffCanvas = ({ children, isOpen }: any) =>
		isOpen ? <div data-testid='offcanvas'>{children}</div> : null;
	const OffCanvasBody = ({ children }: any) => <div>{children}</div>;
	const OffCanvasHeader = ({ children }: any) => <div>{children}</div>;
	const OffCanvasTitle = ({ children }: any) => <div>{children}</div>;
	return { default: OffCanvas, OffCanvasBody, OffCanvasHeader, OffCanvasTitle };
});

const baseProps = {
	isOpen: true,
	setOpen: vi.fn(),
	guidelineId: 1,
	guidelines: [
		{ id: 1, title: 'Old', description: 'Old desc' },
		{ id: 2, title: 'Other', description: 'Other desc' },
	],
	guidelineItem: { id: 1, title: 'Old', description: 'Old desc' },
	onSetGuidelines: vi.fn(),
	onFormSubmit: vi.fn().mockResolvedValue(undefined),
};

describe('EditGuidelineModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		baseProps.setOpen = vi.fn();
		baseProps.onSetGuidelines = vi.fn();
		baseProps.onFormSubmit = vi.fn().mockResolvedValue(undefined);
	});

	it('does not render when isOpen=false', () => {
		render(<EditGuideline {...(baseProps as any)} isOpen={false} />);
		expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
	});

	it('renders form pre-filled with guidelineItem values', () => {
		render(<EditGuideline {...(baseProps as any)} />);
		expect(screen.getByTestId('input-title')).toHaveValue('Old');
		expect(screen.getByTestId('input-description')).toHaveValue('Old desc');
	});

	it('Save button disabled when form not dirty', () => {
		render(<EditGuideline {...(baseProps as any)} />);
		expect(screen.getByText('Save').closest('button')).toBeDisabled();
	});

	it('Cancel button calls setOpen(false)', async () => {
		const setOpen = vi.fn();
		render(<EditGuideline {...(baseProps as any)} setOpen={setOpen} />);
		await userEvent.click(screen.getByText('Cancel'));
		expect(setOpen).toHaveBeenCalledWith(false);
	});

	it('shows title length error when over 50 chars', async () => {
		render(<EditGuideline {...(baseProps as any)} />);
		const long = 'x'.repeat(51);
		await userEvent.clear(screen.getByTestId('input-title'));
		await userEvent.type(screen.getByTestId('input-title'), long);
		await waitFor(() =>
			expect(screen.getByTestId('error-title')).toHaveTextContent(
				'Title must be maximum 50 characters.',
			),
		);
	});

	it('shows required error when title cleared', async () => {
		render(<EditGuideline {...(baseProps as any)} />);
		await userEvent.clear(screen.getByTestId('input-title'));
		await waitFor(() =>
			expect(screen.getByTestId('error-title')).toHaveTextContent('Required'),
		);
	});

	it('submits with merged updated array, calls API, shows success, tracks event', async () => {
		(brandGuidelinesAPI as any).mockResolvedValue({ code: 200 });
		const setOpen = vi.fn();
		const onSetGuidelines = vi.fn();
		const onFormSubmit = vi.fn().mockResolvedValue(undefined);
		render(
			<EditGuideline
				{...(baseProps as any)}
				setOpen={setOpen}
				onSetGuidelines={onSetGuidelines}
				onFormSubmit={onFormSubmit}
			/>,
		);
		await userEvent.clear(screen.getByTestId('input-title'));
		await userEvent.type(screen.getByTestId('input-title'), 'New title');
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => {
			expect(onSetGuidelines).toHaveBeenCalledWith([
				{ id: 1, title: 'New title', description: 'Old desc' },
				{ id: 2, title: 'Other', description: 'Other desc' },
			]);
			expect(brandGuidelinesAPI).toHaveBeenCalledWith({
				guidelines: {
					updated: [
						{ id: 1, title: 'New title', description: 'Old desc' },
						{ id: 2, title: 'Other', description: 'Other desc' },
					],
				},
			});
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				'Brand Guidelines has been updated successfully',
			);
			expect(mockTrack).toHaveBeenCalledWith('GuidelinesUpdated', {
				title: 'New title',
				description: 'Old desc',
			});
			expect(onFormSubmit).toHaveBeenCalled();
			expect(setOpen).toHaveBeenCalledWith(false);
		});
	});

	it('community kind: skips API, calls onFormSubmit with payload directly', async () => {
		const onFormSubmit = vi.fn().mockResolvedValue(undefined);
		render(
			<EditGuideline {...(baseProps as any)} kind='community' onFormSubmit={onFormSubmit} />,
		);
		await userEvent.clear(screen.getByTestId('input-title'));
		await userEvent.type(screen.getByTestId('input-title'), 'CommTitle');
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => {
			expect(onFormSubmit).toHaveBeenCalledWith({
				guidelines: {
					updated: [
						{ id: 1, title: 'CommTitle', description: 'Old desc' },
						{ id: 2, title: 'Other', description: 'Other desc' },
					],
				},
			});
			expect(brandGuidelinesAPI).not.toHaveBeenCalled();
		});
	});

	it('logs error when API rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(brandGuidelinesAPI as any).mockRejectedValue(new Error('boom'));
		render(<EditGuideline {...(baseProps as any)} />);
		await userEvent.clear(screen.getByTestId('input-title'));
		await userEvent.type(screen.getByTestId('input-title'), 'New title');
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => expect(errSpy).toHaveBeenCalled());
		errSpy.mockRestore();
	});

	it('does nothing when guidelineId missing', async () => {
		render(<EditGuideline {...(baseProps as any)} guidelineId={undefined} />);
		await userEvent.clear(screen.getByTestId('input-title'));
		await userEvent.type(screen.getByTestId('input-title'), 'X');
		await userEvent.click(screen.getByText('Save'));
		expect(brandGuidelinesAPI).not.toHaveBeenCalled();
	});
});
