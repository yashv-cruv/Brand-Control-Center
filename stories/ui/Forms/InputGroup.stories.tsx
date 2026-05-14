import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Button from '@components/bootstrap/Button';
import { Frame, Stack, onValue } from '../../_utils';

const meta: Meta<typeof InputGroup> = {
	title: 'UI/Forms/InputGroup',
	component: InputGroup,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof InputGroup>;

const PrefixDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<InputGroup>
				<InputGroupText>@</InputGroupText>
				<Input
					ariaLabel='Username'
					placeholder='username'
					value={value}
					onChange={onValue(setValue)}
				/>
			</InputGroup>
		</Frame>
	);
};

export const WithPrefix: Story = {
	render: () => <PrefixDemo />,
};

const SuffixDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<InputGroup>
				<Input
					ariaLabel='Amount'
					placeholder='0.00'
					value={value}
					onChange={onValue(setValue)}
				/>
				<InputGroupText>USD</InputGroupText>
			</InputGroup>
		</Frame>
	);
};

export const WithSuffix: Story = {
	render: () => <SuffixDemo />,
};

const ButtonDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<InputGroup>
				<Input
					ariaLabel='Search'
					placeholder='Search...'
					value={value}
					onChange={onValue(setValue)}
				/>
				<Button color='primary'>Search</Button>
			</InputGroup>
		</Frame>
	);
};

export const WithButton: Story = {
	render: () => <ButtonDemo />,
};

const BothSidesDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<InputGroup>
				<InputGroupText>$</InputGroupText>
				<Input
					ariaLabel='Amount'
					placeholder='0.00'
					value={value}
					onChange={onValue(setValue)}
				/>
				<InputGroupText>.00</InputGroupText>
			</InputGroup>
		</Frame>
	);
};

export const BothSides: Story = {
	render: () => <BothSidesDemo />,
};

const SizedRow = ({ size, label }: { size?: 'sm' | 'lg'; label: string }) => {
	const [value, setValue] = useState('');
	return (
		<InputGroup size={size}>
			<InputGroupText>{label.toUpperCase()}</InputGroupText>
			<Input
				ariaLabel={label}
				placeholder={label}
				value={value}
				onChange={onValue(setValue)}
			/>
		</InputGroup>
	);
};

export const Sizes: Story = {
	render: () => (
		<Stack gap='0.75rem'>
			<SizedRow size='sm' label='Small' />
			<SizedRow label='Default' />
			<SizedRow size='lg' label='Large' />
		</Stack>
	),
};
