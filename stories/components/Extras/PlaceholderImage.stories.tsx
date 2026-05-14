import type { Meta, StoryObj } from '@storybook/react';
import PlaceholderImage from '@components/extras/PlaceholderImage';
import { Stack } from '../../_utils';

const meta: Meta<typeof PlaceholderImage> = {
	title: 'Components/Extras/PlaceholderImage',
	component: PlaceholderImage,
};
export default meta;
type Story = StoryObj<typeof PlaceholderImage>;

export const Default: Story = {
	render: () => <PlaceholderImage />,
};

export const CustomSize: Story = {
	render: () => <PlaceholderImage width={200} height={120} />,
};

export const CustomText: Story = {
	render: () => <PlaceholderImage width={300} height={150} text='No Image Available' />,
};

export const Sizes: Story = {
	render: () => (
		<Stack gap='1.5rem'>
			<PlaceholderImage width={50} height={50} />
			<PlaceholderImage width={100} height={100} />
			<PlaceholderImage width={200} height={200} />
		</Stack>
	),
};

export const Rectangular: Story = {
	render: () => (
		<Stack gap='1rem'>
			<PlaceholderImage width={400} height={200} text='16:8' />
			<PlaceholderImage width={320} height={180} text='16:9' />
			<PlaceholderImage width={300} height={100} text='Banner' />
		</Stack>
	),
};
