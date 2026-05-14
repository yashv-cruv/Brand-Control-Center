import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { brandGuidelinesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import AddGuideline from '../AddGuidelineModal';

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

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, icon, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}
			data-testid={`btn-${icon ?? children}`}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/OffCanvas', () => {
	const OffCanvas = ({ children, isOpen }: any) =>
		isOpen ? <div data-testid='offcanvas'>{children}</div> : null;
	const OffCanvasBody = ({ children }: any) => <div>{children}</div>;
	const OffCanvasHeader = ({ children }: any) => <div>{children}</div>;
	const OffCanvasTitle = ({ children }: any) => <div>{children}</div>;
	return { default: OffCanvas, OffCanvasBody, OffCanvasHeader, OffCanvasTitle };
});

const mockSetSuggested = { current: null as any };
const mockSetCustom = { current: null as any };

vi.mock('../SuggestedGuideline', () => ({
	default: ({ defaultGuidelines, onSelectedItems }: any) => {
		mockSetSuggested.current = onSelectedItems;
		return (
			<div data-testid='suggested'>
				suggested-count:{defaultGuidelines.length}
				<button
					type='button'
					data-testid='suggested-select'
					onClick={() => onSelectedItems(defaultGuidelines)}>
					select-all
				</button>
			</div>
		);
	},
}));

vi.mock('../CustomGuideline', () => ({
	default: ({ onSelectedItems, addCustomModal, modalStatus }: any) => {
		mockSetCustom.current = onSelectedItems;
		return (
			<div data-testid='custom'>
				custom modal:{String(addCustomModal)} status:{modalStatus}
				<button
					type='button'
					data-testid='custom-add'
					onClick={() =>
						onSelectedItems([{ id: 1, title: 'Cust', description: 'cd', position: 1 }])
					}>
					add-custom
				</button>
			</div>
		);
	},
}));

vi.mock('../GuidelinesList', () => ({
	default: ({ BRANDGUIDELINE }: any) => (
		<div data-testid='added-list'>added:{BRANDGUIDELINE.length}</div>
	),
}));

const defaults = [
	{ id: 10, title: 'Default A', description: 'da' },
	{ id: 11, title: 'Default B', description: 'db' },
];

const baseProps = () => ({
	defaultGuidelines: defaults as any,
	isOpenAddGuideline: true,
	setIsOpenAddGuideline: vi.fn(),
	onSubmit: vi.fn(),
	oldGuidelines: [] as any[],
});

describe('AddGuidelineModal', () => {
	beforeEach(() => vi.clearAllMocks());

	it('does not render when closed', () => {
		render(<AddGuideline {...(baseProps() as any)} isOpenAddGuideline={false} />);
		expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
	});

	it('renders Add guidelines title and New Guideline trigger', () => {
		render(<AddGuideline {...(baseProps() as any)} />);
		expect(screen.getByText('Add guidelines')).toBeInTheDocument();
		expect(screen.getByText('New Guideline')).toBeInTheDocument();
	});

	it('filters defaults already in oldGuidelines (case + trim insensitive)', () => {
		render(
			<AddGuideline
				{...(baseProps() as any)}
				oldGuidelines={[{ id: 99, title: '  default a  ', description: 'x' }]}
			/>,
		);
		expect(screen.getByTestId('suggested')).toHaveTextContent('suggested-count:1');
	});

	it('renders Added section when oldGuidelines present', () => {
		render(
			<AddGuideline
				{...(baseProps() as any)}
				oldGuidelines={[{ id: 1, title: 'Existing', description: 'e' }]}
			/>,
		);
		expect(screen.getByText('Added')).toBeInTheDocument();
		expect(screen.getByTestId('added-list')).toHaveTextContent('added:1');
	});

	it('hides Added heading when no oldGuidelines', () => {
		render(<AddGuideline {...(baseProps() as any)} />);
		expect(screen.queryByText('Added')).not.toBeInTheDocument();
	});

	it('Save disabled when no selections', () => {
		render(<AddGuideline {...(baseProps() as any)} />);
		expect(screen.getByText('Save').closest('button')).toBeDisabled();
	});

	it('selecting custom enables Save', async () => {
		render(<AddGuideline {...(baseProps() as any)} />);
		await userEvent.click(screen.getByTestId('custom-add'));
		await waitFor(() => expect(screen.getByText('Save').closest('button')).not.toBeDisabled());
	});

	it('Cancel closes modal', async () => {
		const setIsOpenAddGuideline = vi.fn();
		render(
			<AddGuideline
				{...(baseProps() as any)}
				setIsOpenAddGuideline={setIsOpenAddGuideline}
			/>,
		);
		await userEvent.click(screen.getByText('Cancel'));
		expect(setIsOpenAddGuideline).toHaveBeenCalledWith(false);
	});

	it('community kind submit: calls onSubmit with merged payload + closes', async () => {
		const onSubmit = vi.fn();
		const setIsOpenAddGuideline = vi.fn();
		render(
			<AddGuideline
				{...(baseProps() as any)}
				kind='community'
				onSubmit={onSubmit}
				setIsOpenAddGuideline={setIsOpenAddGuideline}
				oldGuidelines={[{ id: 5, title: 'Old', description: 'o', position: 1 }]}
			/>,
		);
		await userEvent.click(screen.getByTestId('suggested-select'));
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledTimes(1);
			const payload = onSubmit.mock.calls[0][0];
			expect(payload.guidelines.updated).toEqual([
				{ id: 5, title: 'Old', description: 'o', position: 1 },
			]);
			expect(payload.guidelines.added).toHaveLength(2);
			expect(payload.guidelines.added[0].position).toBe(2);
			expect(payload.guidelines.added[1].position).toBe(3);
			expect(payload.guidelines.added[0].guideline_id).toBe(10);
			expect(setIsOpenAddGuideline).toHaveBeenCalledWith(false);
		});
		expect(brandGuidelinesAPI).not.toHaveBeenCalled();
	});

	it('non-community: calls API, success notification, tracks GuidelinesAdded', async () => {
		(brandGuidelinesAPI as any).mockResolvedValue({ code: 200 });
		const onSubmit = vi.fn();
		render(<AddGuideline {...(baseProps() as any)} onSubmit={onSubmit} />);
		await userEvent.click(screen.getByTestId('custom-add'));
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => {
			expect(brandGuidelinesAPI).toHaveBeenCalled();
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				'Brand Guidelines has been updated successfully',
			);
			expect(mockTrack).toHaveBeenCalledWith(
				'GuidelinesAdded',
				expect.objectContaining({ added_guidelines: expect.any(Array) }),
			);
			expect(onSubmit).toHaveBeenCalled();
		});
	});

	it('logs error when API rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(brandGuidelinesAPI as any).mockRejectedValue(new Error('boom'));
		render(<AddGuideline {...(baseProps() as any)} />);
		await userEvent.click(screen.getByTestId('custom-add'));
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => expect(errSpy).toHaveBeenCalled());
		errSpy.mockRestore();
	});
});
