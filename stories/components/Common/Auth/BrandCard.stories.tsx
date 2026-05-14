import type { Meta, StoryObj } from '@storybook/react';
import { BrandCard } from '@common/partial/Auth';

const meta: Meta<typeof BrandCard> = {
	title: 'Components/Common/Auth/BrandCard',
	component: BrandCard,
	tags: ['autodocs'],
	args: {
		logo: '',
		name: 'Acme Corp',
	},
};

export default meta;
type Story = StoryObj<typeof BrandCard>;

export const Default: Story = {};

export const WithCommunitiesCount: Story = {
	args: {
		communitiesCount: 12,
	},
};

export const WithArrowButton: Story = {
	args: {
		communitiesCount: 8,
		displayArrowButton: true,
		onBrandClick: () => {},
	},
};

export const Loading: Story = {
	args: {
		communitiesCount: 8,
		displayArrowButton: true,
		isLoading: true,
	},
};

/** Simulates a picker list — multiple brands a user can switch between. */
export const BrandList: Story = {
	render: () => (
		<div style={{ maxWidth: 420, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
			{[
				{ name: 'Acme Corp', communitiesCount: 12 },
				{ name: 'TechHub Studios', communitiesCount: 7 },
				{ name: 'Design Co.', communitiesCount: 3 },
			].map((brand) => (
				<BrandCard
					key={brand.name}
					logo=''
					name={brand.name}
					communitiesCount={brand.communitiesCount}
					displayArrowButton
					onBrandClick={() => {}}
				/>
			))}
		</div>
	),
};
