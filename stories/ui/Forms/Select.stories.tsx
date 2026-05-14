import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Select from '@components/bootstrap/forms/Select';
import Option from '@components/bootstrap/Option';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { Frame, Stack, onValue } from '../../_utils';

const meta: Meta<typeof Select> = {
	title: 'UI/Forms/Select',
	component: Select,
};

export default meta;
type Story = StoryObj<typeof Select>;

const SelectDemo = ({
	placeholder,
	size,
	disabled,
}: {
	placeholder?: string;
	size?: 'sm' | 'lg';
	disabled?: boolean;
}) => {
	const [value, setValue] = useState('');
	return (
		<Select
			ariaLabel='Demo select'
			placeholder={placeholder}
			size={size}
			disabled={disabled}
			value={value}
			onChange={onValue(setValue)}
			style={{ maxWidth: 300 }}>
			<Option value='apple'>Apple</Option>
			<Option value='banana'>Banana</Option>
			<Option value='cherry'>Cherry</Option>
		</Select>
	);
};

export const Default: Story = {
	render: () => <SelectDemo />,
};

export const WithPlaceholder: Story = {
	render: () => <SelectDemo placeholder='Choose an option...' />,
};

export const Sizes: Story = {
	render: () => (
		<Stack gap='0.75rem' width={300}>
			<SelectDemo size='sm' placeholder='Small' />
			<SelectDemo placeholder='Default' />
			<SelectDemo size='lg' placeholder='Large' />
		</Stack>
	),
};

export const Disabled: Story = {
	render: () => <SelectDemo disabled />,
};

const ControlledDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame width={300}>
			<FormGroup id='sel-controlled' label={`Selected: ${value || 'none'}`}>
				<Select
					id='sel-controlled'
					ariaLabel='Controlled select'
					value={value}
					onChange={onValue(setValue)}>
					<Option value=''>Choose...</Option>
					<Option value='design'>Design</Option>
					<Option value='engineering'>Engineering</Option>
					<Option value='product'>Product</Option>
				</Select>
			</FormGroup>
		</Frame>
	);
};

export const Controlled: Story = {
	render: () => <ControlledDemo />,
};
