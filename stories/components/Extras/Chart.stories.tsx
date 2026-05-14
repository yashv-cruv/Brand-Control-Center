import type { Meta, StoryObj } from '@storybook/react';
import Chart from '@components/extras/Chart';
import { Stack } from '../../_utils';

const meta: Meta<typeof Chart> = {
	title: 'Components/Extras/Chart',
	component: Chart,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Chart>;

export const LineChart: Story = {
	render: () => (
		<Chart
			type='line'
			width={500}
			height={300}
			series={[
				{ name: 'Revenue', data: [30, 40, 45, 50, 49, 60, 70, 91] },
				{ name: 'Expenses', data: [20, 25, 30, 28, 35, 40, 50, 60] },
			]}
			options={{
				chart: { toolbar: { show: false } },
				xaxis: { categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'] },
				stroke: { curve: 'smooth' },
				legend: { position: 'top' },
			}}
		/>
	),
};

export const BarChart: Story = {
	render: () => (
		<Chart
			type='bar'
			width={500}
			height={300}
			series={[{ name: 'Users', data: [44, 55, 57, 56, 61, 58, 63] }]}
			options={{
				chart: { toolbar: { show: false } },
				xaxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
				plotOptions: { bar: { borderRadius: 4 } },
			}}
		/>
	),
};

export const DonutChart: Story = {
	render: () => (
		<Stack>
			<Chart
				type='donut'
				width={380}
				height={300}
				series={[44, 55, 13, 33]}
				options={{
					labels: ['Communities', 'Loops', 'Members', 'Others'],
					legend: { position: 'bottom' },
				}}
			/>
		</Stack>
	),
};

export const AreaChart: Story = {
	render: () => (
		<Chart
			type='area'
			width={500}
			height={300}
			series={[{ name: 'Active Users', data: [31, 40, 28, 51, 42, 109, 100] }]}
			options={{
				chart: { toolbar: { show: false } },
				xaxis: { categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'] },
				fill: { type: 'gradient' },
				stroke: { curve: 'smooth' },
			}}
		/>
	),
};
