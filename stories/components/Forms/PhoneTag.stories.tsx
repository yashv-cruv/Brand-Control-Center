import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PhoneTag from '@components/post-onboard/PhoneTag';
import { Frame } from '../../_utils';

const meta: Meta<typeof PhoneTag> = {
	title: 'Components/Forms/PhoneTag',
	component: PhoneTag,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof PhoneTag>;

export const Default: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<PhoneTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithExistingChips: Story = {
	render: () => {
		const initial = [
			{ value: '+11234567890', label: '+11234567890' },
			{ value: '+447911123456', label: '+447911123456' },
		];
		const [chips, setChips] = useState<any[]>(initial);
		return (
			<Frame>
				<PhoneTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const Empty: Story = {
	render: () => (
		<Frame>
			<PhoneTag chips={[]} onChipAdd={() => {}} required={() => {}} />
		</Frame>
	),
};
