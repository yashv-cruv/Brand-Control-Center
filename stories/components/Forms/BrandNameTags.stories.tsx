import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import BrandNameTags from '@components/post-onboard/BrandNameTags';
import { Frame } from '../../_utils';

// Note: live search (>= 3 chars) calls searchBrandsAPI — won't resolve in Storybook.
// Pre-filled chip stories demonstrate the rendered state without network.

const meta: Meta<typeof BrandNameTags> = {
	title: 'Components/Forms/BrandNameTags',
	component: BrandNameTags,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof BrandNameTags>;

export const Default: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<BrandNameTags chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithExistingChips: Story = {
	render: () => {
		const initial = [
			{ value: 'acme_brand', label: 'acme_brand' },
			{ value: 'globex_inc', label: 'globex_inc' },
		];
		const [chips, setChips] = useState<any[]>(initial);
		return (
			<Frame>
				<BrandNameTags chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};
