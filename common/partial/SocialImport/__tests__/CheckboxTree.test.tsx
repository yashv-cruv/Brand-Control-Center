import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import CheckboxTree from '../CheckboxTree';
import type { Item } from '../type';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	createUseStyles: () => () => ({ alertButton: 'alertButton' }),
}));

vi.mock('@hooks/useBrandRouter', () => ({
	generatePath: vi.fn(() => '/mock-path'),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`}>{icon}</span>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({ type, placeholder, value, onChange }: any) => (
		<input type={type} placeholder={placeholder} value={value ?? ''} onChange={onChange} />
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick, isDisable, to }: any) => (
		<button onClick={onClick} disabled={isDisable} data-href={to}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	__esModule: true,
	default: ({ children, isDismissible }: any) => (
		<div data-testid='alert'>
			{children}
			{isDismissible && <button data-testid='dismiss-alert'>×</button>}
		</div>
	),
}));

vi.mock('@assets/icons/youtube.svg', () => ({ default: 'youtube.svg' }));
vi.mock('@assets/icons/tiktok.svg', () => ({ default: 'tiktok.svg' }));
vi.mock('@assets/icons/instagram.svg', () => ({ default: 'instagram.svg' }));

vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src, size, className }: any) => (
		<img src={src} width={size} height={size} className={className} alt='avatar' />
	),
}));

vi.mock('@common/function/onImageError', () => ({
	defaultImg: vi.fn(() => '/default.png'),
	onImageError: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('../../CommonNoResult', () => ({
	__esModule: true,
	default: ({ isShown }: { isShown: boolean }) =>
		isShown ? <div data-testid='no-results'>No results found</div> : null,
}));

vi.mock('../../../../menu', () => ({
	consumerBrandMenu: {
		consumerBrand: { path: '/consumer-brands' },
	},
	dashboardPagesMenu: {
		settings: {
			subMenu: {
				profile: { path: '/settings/profile' },
			},
		},
	},
}));

// ─── Test Data ────────────────────────────────────────────────────────────────
const makeMyBrandItem = (overrides: Partial<Item> = {}): Item => ({
	value: 'brand-1',
	label: 'My Brand',
	checked: false,
	handle: 'my-brand-handle',
	logo: '/brand-logo.png',
	kind: 'my brand',
	children: [
		{
			value: 'child-1',
			label: 'youtube-handle',
			checked: false,
			platform: 'youtube',
			editable: true,
		},
		{
			value: 'child-2',
			label: 'insta-handle',
			checked: false,
			platform: 'instagram',
			editable: true,
		},
	],
	...overrides,
});

const makeConsumerBrandItem = (overrides: Partial<Item> = {}): Item => ({
	value: 'consumer-1',
	label: 'Consumer Brand',
	checked: false,
	handle: 'consumer-handle',
	logo: '/consumer-logo.png',
	kind: 'consumer brand',
	children: [
		{
			value: 'child-3',
			label: 'tiktok-handle',
			checked: false,
			platform: 'tiktok',
			editable: true,
		},
	],
	...overrides,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns the accordion toggle div for an item with the given handle text. */
const getAccordionToggle = (handleText: string) => {
	const span = screen.getByText(`@${handleText}`);
	return span.closest('[role="button"]') as HTMLElement;
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CheckboxTree', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ── Empty State ──────────────────────────────────────────────────────────
	describe('empty state', () => {
		it('renders the empty placeholder when no items are provided and isEmptyView is true', () => {
			render(<CheckboxTree />);
			expect(screen.getByText('No consumer brand found.')).toBeInTheDocument();
			expect(screen.getByText('All brands will be displayed here.')).toBeInTheDocument();
		});

		it('renders the "Add Brand to Earn" button in the empty state', () => {
			render(<CheckboxTree />);
			expect(screen.getByText('Add Brand to Earn')).toBeInTheDocument();
		});

		it('does not render the empty view when isEmptyView is false', () => {
			render(<CheckboxTree isEmptyView={false} />);
			expect(screen.queryByText('No consumer brand found.')).not.toBeInTheDocument();
		});

		it('does not render the empty view when brands exist', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.queryByText('No consumer brand found.')).not.toBeInTheDocument();
		});

		it('renders without crashing when called with no props', () => {
			expect(() => render(<CheckboxTree />)).not.toThrow();
		});
	});

	// ── My Brand Section ─────────────────────────────────────────────────────
	describe('My Brand section', () => {
		it('renders the "My Brand" section header', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByRole('heading', { name: 'My Brand' })).toBeInTheDocument();
		});

		it('renders the "Manage handles" button', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByText('Manage handles')).toBeInTheDocument();
		});

		it('renders the brand label in both the section heading and the accordion row', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			// 'My Brand' appears in the h5 section heading and inside the accordion header
			expect(screen.getAllByText('My Brand').length).toBeGreaterThanOrEqual(2);
		});

		it('renders the brand handle with @ prefix', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByText('@my-brand-handle')).toBeInTheDocument();
		});

		it('shows "0 selected" count initially', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByText('0 selected')).toBeInTheDocument();
		});

		it('renders a parent checkbox for each brand', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			const parentCheckbox = document.getElementById('checkbox-brand-1') as HTMLInputElement;
			expect(parentCheckbox).toBeInTheDocument();
			expect(parentCheckbox.type).toBe('checkbox');
		});
	});

	// ── Consumer Brands Section ──────────────────────────────────────────────
	describe('Consumer Brands section', () => {
		it('renders the "Consumer Brands" header with item count', () => {
			render(<CheckboxTree initialItems={[makeConsumerBrandItem()]} />);
			expect(screen.getByText('Consumer Brands (1)')).toBeInTheDocument();
		});

		it('renders the "Add Brand Partner" button', () => {
			render(<CheckboxTree initialItems={[makeConsumerBrandItem()]} />);
			expect(screen.getByText('Add Brand Partner')).toBeInTheDocument();
		});

		it('does not render "Add Brand Partner" when isTitleHeader is false', () => {
			render(<CheckboxTree initialItems={[makeConsumerBrandItem()]} isTitleHeader={false} />);
			expect(screen.queryByText('Add Brand Partner')).not.toBeInTheDocument();
		});

		it('renders both sections when both brand types are provided', () => {
			const items = [makeMyBrandItem(), makeConsumerBrandItem()];
			render(<CheckboxTree initialItems={items} />);
			expect(screen.getByRole('heading', { name: 'My Brand' })).toBeInTheDocument();
			expect(screen.getByText('Consumer Brands (1)')).toBeInTheDocument();
		});
	});

	// ── Alert ────────────────────────────────────────────────────────────────
	describe('alert', () => {
		it('renders an alert when no handles are checked and brands exist', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
			expect(screen.getByText(/Select new social handles to import/)).toBeInTheDocument();
		});

		it('does not render the alert when isAlert is false', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} isAlert={false} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('does not render the alert when an editable child is already checked', () => {
			const item = makeMyBrandItem({
				children: [
					{
						value: 'child-1',
						label: 'youtube-handle',
						checked: true,
						platform: 'youtube',
						editable: true,
					},
				],
			});
			render(<CheckboxTree initialItems={[item]} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});
	});

	// ── Select All ───────────────────────────────────────────────────────────
	describe('Select All checkbox', () => {
		it('renders when brands exist and isSelectAll is true', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByLabelText('Select All')).toBeInTheDocument();
		});

		it('does not render when isSelectAll is false', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} isSelectAll={false} />);
			expect(screen.queryByLabelText('Select All')).not.toBeInTheDocument();
		});

		it('checking Select All removes the alert (all children become checked)', async () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();

			await userEvent.click(screen.getByLabelText('Select All'));

			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('unchecking Select All after all are selected restores the alert', async () => {
			const item = makeMyBrandItem({
				children: [
					{
						value: 'child-1',
						label: 'h1',
						checked: true,
						platform: 'youtube',
						editable: true,
					},
					{
						value: 'child-2',
						label: 'h2',
						checked: true,
						platform: 'instagram',
						editable: true,
					},
				],
			});
			render(<CheckboxTree initialItems={[item]} />);

			await userEvent.click(screen.getByLabelText('Select All'));

			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});
	});

	// ── Search ───────────────────────────────────────────────────────────────
	describe('search', () => {
		it('renders the search input when brands exist and isSearch is true', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByPlaceholderText('Search for brand')).toBeInTheDocument();
		});

		it('does not render the search input when isSearch is false', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} isSearch={false} />);
			expect(screen.queryByPlaceholderText('Search for brand')).not.toBeInTheDocument();
		});

		it('filters brands so only matching labels are shown', () => {
			const items = [
				makeMyBrandItem({ value: 'b1', label: 'Alpha Brand', handle: 'alpha-h' }),
				makeConsumerBrandItem({ value: 'b2', label: 'Beta Brand', handle: 'beta-h' }),
			];
			render(<CheckboxTree initialItems={items} />);

			fireEvent.change(screen.getByPlaceholderText('Search for brand'), {
				target: { value: 'Alpha' },
			});

			expect(screen.getByText('Alpha Brand')).toBeInTheDocument();
			expect(screen.queryByText('Beta Brand')).not.toBeInTheDocument();
		});

		it('shows NoResultsState when search matches nothing', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);

			fireEvent.change(screen.getByPlaceholderText('Search for brand'), {
				target: { value: 'XYZ_NO_MATCH' },
			});

			expect(screen.getByTestId('no-results')).toBeInTheDocument();
		});

		it('restores all brands when search is cleared', () => {
			const items = [
				makeMyBrandItem({ value: 'b1', label: 'Alpha Brand', handle: 'alpha-h' }),
				makeConsumerBrandItem({ value: 'b2', label: 'Beta Brand', handle: 'beta-h' }),
			];
			render(<CheckboxTree initialItems={items} />);

			const searchInput = screen.getByPlaceholderText('Search for brand');
			fireEvent.change(searchInput, { target: { value: 'Alpha' } });
			expect(screen.queryByText('Beta Brand')).not.toBeInTheDocument();

			fireEvent.change(searchInput, { target: { value: '' } });
			expect(screen.getByText('Beta Brand')).toBeInTheDocument();
		});

		it('matches brands by child label when the parent label does not match', () => {
			const item = makeMyBrandItem({
				label: 'Unrelated Parent',
				handle: 'unrelated-h',
				children: [
					{
						value: 'c1',
						label: 'youtube-special',
						checked: false,
						platform: 'youtube',
						editable: true,
					},
				],
			});
			render(<CheckboxTree initialItems={[item]} />);

			fireEvent.change(screen.getByPlaceholderText('Search for brand'), {
				target: { value: 'youtube-special' },
			});

			expect(screen.getByText('Unrelated Parent')).toBeInTheDocument();
		});
	});

	// ── Accordion ────────────────────────────────────────────────────────────
	describe('accordion', () => {
		it('expands to show children when the accordion toggle is clicked', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);

			fireEvent.click(getAccordionToggle('my-brand-handle'));

			expect(screen.getByText('@youtube-handle')).toBeInTheDocument();
			expect(screen.getByText('@insta-handle')).toBeInTheDocument();
		});

		it('collapses children when the accordion toggle is clicked a second time', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);

			fireEvent.click(getAccordionToggle('my-brand-handle'));
			expect(screen.getByText('@youtube-handle')).toBeInTheDocument();

			fireEvent.click(getAccordionToggle('my-brand-handle'));
			expect(screen.queryByText('@youtube-handle')).not.toBeInTheDocument();
		});

		it('shows "Add New Social Handle" button when a my-brand accordion is expanded', () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);

			fireEvent.click(getAccordionToggle('my-brand-handle'));

			expect(screen.getByText(/Add New Social Handle/)).toBeInTheDocument();
		});

		it('does not show "Add New Social Handle" button when isAddNewSocialHandle is false', () => {
			render(
				<CheckboxTree initialItems={[makeMyBrandItem()]} isAddNewSocialHandle={false} />,
			);

			fireEvent.click(getAccordionToggle('my-brand-handle'));

			expect(screen.queryByText(/Add New Social Handle/)).not.toBeInTheDocument();
		});

		it('only expands one accordion at a time', () => {
			const items = [
				makeMyBrandItem({
					value: 'b1',
					handle: 'handle-a',
					label: 'Brand A',
					children: [
						{
							value: 'c1',
							label: 'child-a',
							checked: false,
							platform: 'youtube',
							editable: true,
						},
					],
				}),
				makeConsumerBrandItem({
					value: 'b2',
					handle: 'handle-b',
					label: 'Brand B',
					children: [
						{
							value: 'c2',
							label: 'child-b',
							checked: false,
							platform: 'tiktok',
							editable: true,
						},
					],
				}),
			];
			render(<CheckboxTree initialItems={items} />);

			fireEvent.click(getAccordionToggle('handle-a'));
			expect(screen.getByText('@child-a')).toBeInTheDocument();
			expect(screen.queryByText('@child-b')).not.toBeInTheDocument();

			fireEvent.click(getAccordionToggle('handle-b'));
			expect(screen.queryByText('@child-a')).not.toBeInTheDocument();
			expect(screen.getByText('@child-b')).toBeInTheDocument();
		});
	});

	// ── Parent Checkbox ──────────────────────────────────────────────────────
	describe('parent checkbox', () => {
		it('checking the parent selects all editable children', async () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);

			await userEvent.click(document.getElementById('checkbox-brand-1')!);

			// Alert disappears because all editable children are now checked
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('unchecking the parent deselects all editable children', async () => {
			const item = makeMyBrandItem({
				checked: true,
				children: [
					{
						value: 'child-1',
						label: 'h1',
						checked: true,
						platform: 'youtube',
						editable: true,
					},
				],
			});
			render(<CheckboxTree initialItems={[item]} />);

			await userEvent.click(document.getElementById('checkbox-brand-1')!);

			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('does not change non-editable children when parent is checked', async () => {
			const onSetItems = vi.fn();
			const item = makeMyBrandItem({
				children: [
					{
						value: 'child-1',
						label: 'h1',
						checked: true,
						platform: 'youtube',
						editable: false,
					},
					{
						value: 'child-2',
						label: 'h2',
						checked: false,
						platform: 'instagram',
						editable: true,
					},
				],
			});
			render(<CheckboxTree initialItems={[item]} OnSetItems={onSetItems} />);

			await userEvent.click(document.getElementById('checkbox-brand-1')!);

			const lastCall = onSetItems.mock.calls[onSetItems.mock.calls.length - 1][0];
			const updatedBrand = lastCall.find((b: any) => b.value === 'brand-1');
			const nonEditableChild = updatedBrand.children.find((c: any) => c.value === 'child-1');
			// Non-editable child retains its original checked value (true)
			expect(nonEditableChild.checked).toBe(true);
		});
	});

	// ── Child Checkbox ───────────────────────────────────────────────────────
	describe('child checkbox', () => {
		it('checking a child increments the selected count', async () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByText('0 selected')).toBeInTheDocument();

			fireEvent.click(getAccordionToggle('my-brand-handle'));

			// Order after accordion expands: [select-all, parent-brand-1, child-1, child-2]
			const allCheckboxes = screen.getAllByRole('checkbox');
			await userEvent.click(allCheckboxes[2]);

			expect(screen.getByText('1 selected')).toBeInTheDocument();
		});

		it('dismisses the alert after a child is checked', async () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();

			fireEvent.click(getAccordionToggle('my-brand-handle'));

			const allCheckboxes = screen.getAllByRole('checkbox');
			await userEvent.click(allCheckboxes[2]);

			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('checking all children makes the selected count equal the total', async () => {
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} />);
			fireEvent.click(getAccordionToggle('my-brand-handle'));

			const allCheckboxes = screen.getAllByRole('checkbox');
			await userEvent.click(allCheckboxes[2]);
			await userEvent.click(allCheckboxes[3]);

			expect(screen.getByText('2 selected')).toBeInTheDocument();
		});
	});

	// ── OnSetItems callback ──────────────────────────────────────────────────
	describe('OnSetItems callback', () => {
		it('is called on initial mount', () => {
			const onSetItems = vi.fn();
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} OnSetItems={onSetItems} />);
			expect(onSetItems).toHaveBeenCalled();
		});

		it('is called with updated items after a parent checkbox changes', async () => {
			const onSetItems = vi.fn();
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} OnSetItems={onSetItems} />);

			await userEvent.click(document.getElementById('checkbox-brand-1')!);

			expect(onSetItems).toHaveBeenCalled();
			const lastCallArg = onSetItems.mock.calls[onSetItems.mock.calls.length - 1][0];
			expect(Array.isArray(lastCallArg)).toBe(true);
		});

		it('is called with the correct brand structure', () => {
			const onSetItems = vi.fn();
			render(<CheckboxTree initialItems={[makeMyBrandItem()]} OnSetItems={onSetItems} />);

			const lastCallArg = onSetItems.mock.calls[onSetItems.mock.calls.length - 1][0];
			expect(lastCallArg[0]).toHaveProperty('value', 'brand-1');
			expect(lastCallArg[0]).toHaveProperty('children');
		});
	});

	// ── removeCheked prop ────────────────────────────────────────────────────
	describe('removeCheked prop', () => {
		it('clears editable children when removeCheked becomes true', () => {
			const item = makeMyBrandItem({
				children: [
					{
						value: 'child-1',
						label: 'h1',
						checked: true,
						platform: 'youtube',
						editable: true,
					},
				],
			});
			const { rerender } = render(
				<CheckboxTree initialItems={[item]} removeCheked={false} />,
			);
			// initially child is checked so alert is hidden
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();

			rerender(<CheckboxTree initialItems={[item]} removeCheked={true} />);
			// after clearing, alert reappears
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('preserves non-editable checked children when removeCheked is true', () => {
			const onSetItems = vi.fn();
			const item = makeMyBrandItem({
				children: [
					{
						value: 'child-1',
						label: 'h1',
						checked: true,
						platform: 'youtube',
						editable: false,
					},
					{
						value: 'child-2',
						label: 'h2',
						checked: true,
						platform: 'instagram',
						editable: true,
					},
				],
			});
			const { rerender } = render(
				<CheckboxTree initialItems={[item]} removeCheked={false} OnSetItems={onSetItems} />,
			);

			rerender(
				<CheckboxTree initialItems={[item]} removeCheked={true} OnSetItems={onSetItems} />,
			);

			const lastCallArg = onSetItems.mock.calls[onSetItems.mock.calls.length - 1][0];
			const updatedBrand = lastCallArg.find((b: any) => b.value === 'brand-1');
			const nonEditableChild = updatedBrand.children.find((c: any) => c.value === 'child-1');
			expect(nonEditableChild.checked).toBe(true);
		});
	});
});
