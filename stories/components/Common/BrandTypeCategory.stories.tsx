import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import Alert from '@components/bootstrap/Alert';
import { Frame } from '../../_utils';

type Category = 1 | 2 | 3;

interface CategoryBoxesProps {
	selected?: Category;
	disabled?: boolean;
	onChange?: (category: Category) => void;
}

const CATEGORY_LABELS: Record<Category, string> = {
	1: 'Retail Network / Marketplace',
	2: 'Media',
	3: 'Consumer',
};

const CategoryBoxes = ({ selected = 1, disabled = false, onChange }: CategoryBoxesProps) => {
	const handleClick = (cat: Category) => {
		if (!disabled) onChange?.(cat);
	};

	const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>, cat: Category) => {
		if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			onChange?.(cat);
		}
	};

	return (
		<>
			<FormGroup>
				<ChecksGroup isInline className='d-flex gap-3 category'>
					<div
						className={`category-box ${selected === 1 ? 'active' : ''}`}
						onClick={() => handleClick(1)}
						onKeyPress={(e) => handleKeyPress(e, 1)}
						role='button'
						tabIndex={0}
						aria-pressed={selected === 1}
						id='categoryOne'>
						<Icon
							icon='ShoppingCart'
							className='flex-shrink-0'
							size='2x'
							style={{ color: '#6C5DD3' }}
						/>
						<Checks
							type='radio'
							id='categoryOne'
							label='Retail Network/ Marketplace'
							name='category'
							value={1}
							onChange={(_e) => handleClick(1)}
							checked={selected === 1}
							disabled={disabled}
						/>
					</div>

					<div
						className={`category-box ${selected === 2 ? 'active' : ''}`}
						onClick={() => handleClick(2)}
						onKeyPress={(e) => handleKeyPress(e, 2)}
						role='button'
						tabIndex={0}
						aria-pressed={selected === 2}
						id='categoryTwo'>
						<Icon
							icon='VideoLibrary'
							className='flex-shrink-0'
							size='2x'
							color='secondary'
						/>
						<Checks
							type='radio'
							id='categoryTwo'
							label='Media'
							name='category'
							value={2}
							onChange={(_e) => handleClick(2)}
							checked={selected === 2}
							disabled={disabled}
						/>
					</div>

					<div
						className={`category-box ${selected === 3 ? 'active' : ''}`}
						onClick={() => handleClick(3)}
						onKeyPress={(e) => handleKeyPress(e, 3)}
						role='button'
						tabIndex={0}
						aria-pressed={selected === 3}
						id='categoryThree'>
						<Icon
							icon='ShoppingBag'
							className='flex-shrink-0'
							size='2x'
							color='warning'
						/>
						<Checks
							type='radio'
							id='categoryThree'
							label='Consumer'
							name='category'
							value={3}
							onChange={(_e) => handleClick(3)}
							checked={selected === 3}
							disabled={disabled}
						/>
					</div>
				</ChecksGroup>
			</FormGroup>

			{selected === 2 && (
				<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2 mt-4'>
					<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
					Sorry, the Community Media Network for Media Brand is still in development. Stay
					tuned!
				</Alert>
			)}

			{selected === 3 && (
				<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2 mt-4'>
					<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
					Sorry, the Community Media Network for Consumer Brand is still in development.
					Stay tuned!
				</Alert>
			)}
		</>
	);
};

const meta: Meta<typeof CategoryBoxes> = {
	title: 'Components/Common/BrandTypeCategory',
	component: CategoryBoxes,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof CategoryBoxes>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={720}>
			<CategoryBoxes selected={1} />
		</Frame>
	),
};

export const Interactive: Story = {
	render: () => {
		const [category, setCategory] = useState<Category>(1);
		return (
			<Frame width={720}>
				<CategoryBoxes selected={category} onChange={setCategory} />
				<p style={{ marginTop: '0.75rem', fontSize: 13, color: '#6c757d' }}>
					Selected: <strong>{CATEGORY_LABELS[category]}</strong>
				</p>
			</Frame>
		);
	},
};

export const RetailSelected: Story = {
	render: () => (
		<Frame width={720}>
			<CategoryBoxes selected={1} />
		</Frame>
	),
};

export const MediaSelected: Story = {
	render: () => (
		<Frame width={720}>
			<CategoryBoxes selected={2} />
		</Frame>
	),
};

export const ConsumerSelected: Story = {
	render: () => (
		<Frame width={720}>
			<CategoryBoxes selected={3} />
		</Frame>
	),
};

export const Disabled: Story = {
	render: () => (
		<Frame width={720}>
			<CategoryBoxes selected={1} disabled />
		</Frame>
	),
};
