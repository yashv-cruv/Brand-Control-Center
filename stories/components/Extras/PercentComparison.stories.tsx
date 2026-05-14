import type { Meta, StoryObj } from '@storybook/react';
import PercentComparison from '@components/extras/PercentComparison';
import { Stack } from '../../_utils';

const meta: Meta<typeof PercentComparison> = {
	title: 'Components/Extras/PercentComparison',
	component: PercentComparison,
};
export default meta;
type Story = StoryObj<typeof PercentComparison>;

export const Default: Story = {
	render: () => <PercentComparison valueOne={120} valueTwo={100} />,
};

export const Positive: Story = {
	render: () => <PercentComparison valueOne={150} valueTwo={100} />,
};

export const Negative: Story = {
	render: () => <PercentComparison valueOne={80} valueTwo={100} />,
};

export const Flat: Story = {
	render: () => <PercentComparison valueOne={100} valueTwo={100} />,
};

export const AllStates: Story = {
	render: () => (
		<Stack gap='1.5rem' width={300}>
			<div>
				<small style={{ fontSize: 12, opacity: 0.6 }}>Positive (+20%)</small>
				<div>
					<PercentComparison valueOne={120} valueTwo={100} />
				</div>
			</div>
			<div>
				<small style={{ fontSize: 12, opacity: 0.6 }}>Negative (-20%)</small>
				<div>
					<PercentComparison valueOne={80} valueTwo={100} />
				</div>
			</div>
			<div>
				<small style={{ fontSize: 12, opacity: 0.6 }}>Flat (0%)</small>
				<div>
					<PercentComparison valueOne={100} valueTwo={100} />
				</div>
			</div>
		</Stack>
	),
};
