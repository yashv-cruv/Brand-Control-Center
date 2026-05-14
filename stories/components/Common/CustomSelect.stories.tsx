import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CustomSelect from '@components/CustomSelect';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof CustomSelect> = {
	title: 'Components/Common/CustomSelect',
	component: CustomSelect,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CustomSelect>;

const options = [
	{ value: 'apple', label: 'Apple' },
	{ value: 'banana', label: 'Banana' },
	{ value: 'cherry', label: 'Cherry' },
	{ value: 'date', label: 'Date' },
];

const optionsWithIcons = [
	{ value: 'home', label: 'Home', icon: 'Home' },
	{ value: 'settings', label: 'Settings', icon: 'Settings' },
	{ value: 'profile', label: 'Profile', icon: 'Person' },
	{ value: 'logout', label: 'Logout', icon: 'Logout' },
];

const optionsWithDisabled = [
	{ value: 'active', label: 'Active' },
	{ value: 'pending', label: 'Pending' },
	{
		value: 'archived',
		label: 'Archived (unavailable)',
		disabled: true,
		tooltip: 'Cannot select archived items',
	},
	{
		value: 'deleted',
		label: 'Deleted',
		disabled: true,
		tooltip: 'Deleted items cannot be selected',
	},
];

export const Default: Story = {
	render: () => {
		const [value, setValue] = useState<string | number>('');
		return (
			<Frame>
				<CustomSelect
					options={options}
					value={value}
					onChange={setValue}
					placeholder='Select a fruit'
				/>
			</Frame>
		);
	},
};

export const WithIcons: Story = {
	render: () => {
		const [value, setValue] = useState<string | number>('');
		return (
			<Frame>
				<CustomSelect
					options={optionsWithIcons}
					value={value}
					onChange={setValue}
					placeholder='Select a page'
					showSelected
				/>
			</Frame>
		);
	},
};

export const WithDisabledOptions: Story = {
	render: () => {
		const [value, setValue] = useState<string | number>('');
		return (
			<Frame>
				<CustomSelect
					options={optionsWithDisabled}
					value={value}
					onChange={setValue}
					placeholder='Select status'
				/>
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => (
		<Frame>
			<CustomSelect
				options={options}
				value='apple'
				onChange={() => {}}
				placeholder='Select'
				disabled
			/>
		</Frame>
	),
};

export const WithValidationError: Story = {
	render: () => {
		const [value, setValue] = useState<string | number>('');
		return (
			<Frame>
				<CustomSelect
					options={options}
					value={value}
					onChange={setValue}
					placeholder='Select a fruit'
					invalidFeedback={!value ? 'This field is required' : undefined}
				/>
			</Frame>
		);
	},
};

export const AllVariants: Story = {
	render: () => {
		const [v1, setV1] = useState<string | number>('');
		const [v2, setV2] = useState<string | number>('home');
		return (
			<Stack gap='1.5rem'>
				<div>
					<small style={{ fontSize: 12, opacity: 0.6 }}>Default</small>
					<CustomSelect
						options={options}
						value={v1}
						onChange={setV1}
						placeholder='Select fruit'
					/>
				</div>
				<div>
					<small style={{ fontSize: 12, opacity: 0.6 }}>With icon (pre-selected)</small>
					<CustomSelect
						options={optionsWithIcons}
						value={v2}
						onChange={setV2}
						placeholder='Select page'
						showSelected
					/>
				</div>
				<div>
					<small style={{ fontSize: 12, opacity: 0.6 }}>Disabled</small>
					<CustomSelect
						options={options}
						value='banana'
						onChange={() => {}}
						placeholder='Select'
						disabled
					/>
				</div>
			</Stack>
		);
	},
};
